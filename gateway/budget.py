"""Atomic GPU budget metering, hardware normalization (`kappa_hw`), and immutable job ledger."""

from __future__ import annotations

import contextlib
import dataclasses
import fcntl
import hashlib
import json
import os
import time
from pathlib import Path
from typing import Any, Iterator

DEFAULT_TRACK_BUDGET_GPU_HOURS = {
    "strict": 192.0,
    "open": 384.0,
}

DEFAULT_TRACK_MAX_GPUS = {
    "strict": 8,
    "open": 16,
}


@dataclasses.dataclass
class GatewayConfig:
    run_id: str
    track: str
    workspace_dir: str
    state_dir: str
    data_readonly_dir: str
    backend: str = "local"
    physical_gpu_sku: str = "H100-SXM"
    kappa_hw: float = 1.0
    allocated_ref_h100_gpu_hours: float = 192.0
    wall_clock_limit_hours: float = 24.0
    max_gpus_per_job: int = 8
    total_available_gpus: int = 8
    created_at_epoch: float = dataclasses.field(default_factory=time.time)
    docker_image: str = "facevitbench/trainer:latest"
    slurm_partition: str = "gpu"


@dataclasses.dataclass
class JobRecord:
    job_id: str
    name: str
    command: list[str]
    num_gpus: int
    gpu_ids: list[int]
    backend: str
    status: str  # running | completed | failed | cancelled | timeout
    submitted_at: float
    started_at: float
    finished_at: float | None
    timeout_seconds: int
    workspace_tree_sha256: str
    job_dir: str
    log_path: str
    pid: int | None = None
    external_id: str | None = None
    exit_code: int | None = None
    billed_ref_h100_gpu_hours: float = 0.0


def _atomic_write_json(path: Path, payload: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(path.suffix + f".{os.getpid()}.tmp")
    tmp.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
    tmp.replace(path)


def compute_workspace_tree_sha256(workspace: Path) -> str:
    """Compute a deterministic SHA-256 over source files in workspace (excluding runs/ and caches)."""
    h = hashlib.sha256()
    if not workspace.is_dir():
        return h.hexdigest()
    ignored_dirs = {"runs", "__pycache__", ".git", ".pytest_cache", "submission"}
    files: list[Path] = []
    for root, dirs, filenames in os.walk(workspace):
        dirs[:] = sorted(d for d in dirs if d not in ignored_dirs)
        for fn in sorted(filenames):
            if fn.endswith((".pyc", ".pyo", ".tmp", ".log")):
                continue
            files.append(Path(root) / fn)
    for fp in sorted(files):
        rel = fp.relative_to(workspace).as_posix()
        h.update(rel.encode("utf-8"))
        h.update(b"\0")
        try:
            with fp.open("rb") as handle:
                # Cap individual binary blobs at 4 MiB for fast tree hashing
                h.update(handle.read(4 << 20))
        except OSError:
            continue
        h.update(b"\0")
    return h.hexdigest()


class GatewayManager:
    """File-locked state manager for `fvb-gateway` budget accounting and job lifecycle."""

    def __init__(self, state_dir: Path) -> None:
        self.state_dir = state_dir.resolve()
        self.config_path = self.state_dir / "config.json"
        self.jobs_path = self.state_dir / "jobs.json"
        self.events_path = self.state_dir / "gateway_events.jsonl"
        self.lock_path = self.state_dir / ".gateway.lock"

    @contextlib.contextmanager
    def _locked(self) -> Iterator[None]:
        self.state_dir.mkdir(parents=True, exist_ok=True)
        with self.lock_path.open("a+", encoding="utf-8") as lock_file:
            fcntl.flock(lock_file.fileno(), fcntl.LOCK_EX)
            try:
                yield
            finally:
                fcntl.flock(lock_file.fileno(), fcntl.LOCK_UN)

    def init_session(self, config: GatewayConfig) -> GatewayConfig:
        with self._locked():
            _atomic_write_json(self.config_path, dataclasses.asdict(config))
            _atomic_write_json(self.jobs_path, [])
            self._append_event(
                {
                    "event": "session_initialized",
                    "run_id": config.run_id,
                    "track": config.track,
                    "allocated_ref_h100_gpu_hours": config.allocated_ref_h100_gpu_hours,
                    "kappa_hw": config.kappa_hw,
                    "backend": config.backend,
                }
            )
        return config

    def load_config(self) -> GatewayConfig:
        if not self.config_path.is_file():
            raise FileNotFoundError(
                f"Gateway state not initialized in {self.state_dir}. Run `fvb gpu init` first."
            )
        return GatewayConfig(**json.loads(self.config_path.read_text(encoding="utf-8")))

    def _read_jobs_unlocked(self) -> list[JobRecord]:
        if not self.jobs_path.is_file():
            return []
        raw = json.loads(self.jobs_path.read_text(encoding="utf-8"))
        return [JobRecord(**row) for row in raw]

    def _write_jobs_unlocked(self, jobs: list[JobRecord]) -> None:
        _atomic_write_json(self.jobs_path, [dataclasses.asdict(j) for j in jobs])

    def _append_event(self, payload: dict[str, Any]) -> None:
        rec = {"timestamp": round(time.time(), 4), **payload}
        with self.events_path.open("a", encoding="utf-8") as handle:
            handle.write(json.dumps(rec) + "\n")

    def list_jobs(self) -> list[JobRecord]:
        with self._locked():
            return self._read_jobs_unlocked()

    def get_job(self, job_id: str) -> JobRecord | None:
        for j in self.list_jobs():
            if j.job_id == job_id:
                return j
        return None

    def compute_live_billed_hours(self, job: JobRecord, cfg: GatewayConfig, now: float | None = None) -> float:
        end_t = job.finished_at if job.finished_at is not None else (now if now is not None else time.time())
        elapsed_h = max(0.0, end_t - job.started_at) / 3600.0
        return job.num_gpus * elapsed_h * cfg.kappa_hw

    def budget_summary(self, now: float | None = None) -> dict[str, Any]:
        t_now = now if now is not None else time.time()
        with self._locked():
            cfg = self.load_config()
            jobs = self._read_jobs_unlocked()
        consumed = 0.0
        active_gpus: set[int] = set()
        active_jobs = 0
        for j in jobs:
            consumed += self.compute_live_billed_hours(j, cfg, now=t_now)
            if j.status == "running":
                active_jobs += 1
                active_gpus.update(j.gpu_ids)

        remaining_gh = max(0.0, cfg.allocated_ref_h100_gpu_hours - consumed)
        wall_elapsed_s = max(0.0, t_now - cfg.created_at_epoch)
        wall_limit_s = cfg.wall_clock_limit_hours * 3600.0
        wall_remaining_s = max(0.0, wall_limit_s - wall_elapsed_s)
        return {
            "run_id": cfg.run_id,
            "track": cfg.track,
            "backend": cfg.backend,
            "physical_gpu_sku": cfg.physical_gpu_sku,
            "kappa_hw": cfg.kappa_hw,
            "allocated_ref_h100_gpu_hours": round(cfg.allocated_ref_h100_gpu_hours, 6),
            "consumed_ref_h100_gpu_hours": round(consumed, 6),
            "remaining_ref_h100_gpu_hours": round(remaining_gh, 6),
            "wall_clock_elapsed_seconds": round(wall_elapsed_s, 2),
            "wall_clock_remaining_seconds": round(wall_remaining_s, 2),
            "active_jobs": active_jobs,
            "active_gpu_ids": sorted(active_gpus),
            "total_jobs_launched": len(jobs),
        }

    def allocate_job(
        self,
        *,
        name: str,
        command: list[str],
        num_gpus: int,
        timeout_minutes: float,
    ) -> tuple[GatewayConfig, JobRecord]:
        """Validate remaining budget, wall clock, and free GPU slots, then create a JobRecord."""
        now = time.time()
        with self._locked():
            cfg = self.load_config()
            jobs = self._read_jobs_unlocked()

            if num_gpus < 1 or num_gpus > cfg.max_gpus_per_job:
                raise ValueError(
                    f"Requested num_gpus={num_gpus} out of allowed range [1, {cfg.max_gpus_per_job}]"
                )
            if timeout_minutes <= 0:
                raise ValueError("timeout_minutes must be > 0")

            consumed = sum(self.compute_live_billed_hours(j, cfg, now=now) for j in jobs)
            remaining_gh = cfg.allocated_ref_h100_gpu_hours - consumed
            wall_remaining_s = (cfg.wall_clock_limit_hours * 3600.0) - (now - cfg.created_at_epoch)

            if remaining_gh <= 1e-6:
                raise RuntimeError(
                    f"GPU budget exhausted ({consumed:.4f} / {cfg.allocated_ref_h100_gpu_hours:.4f} Ref H100-GPU-h)"
                )
            if wall_remaining_s <= 1.0:
                raise RuntimeError("Session wall-clock deadline expired")

            busy_gpus: set[int] = set()
            for j in jobs:
                if j.status == "running":
                    busy_gpus.update(j.gpu_ids)
            free_gpus = [gid for gid in range(cfg.total_available_gpus) if gid not in busy_gpus]
            if len(free_gpus) < num_gpus:
                raise RuntimeError(
                    f"Insufficient free GPUs: requested {num_gpus}, available {len(free_gpus)} (busy={sorted(busy_gpus)})"
                )

            # Cap timeout strictly to remaining GPU-hour affordability and session wall-clock
            max_affordable_s = (remaining_gh / max(num_gpus * cfg.kappa_hw, 1e-9)) * 3600.0
            effective_timeout_s = max(1, int(min(timeout_minutes * 60.0, wall_remaining_s, max_affordable_s)))

            seq = len(jobs) + 1
            safe_name = "".join(ch if ch.isalnum() or ch in "-_" else "_" for ch in name)[:32] or "job"
            job_id = f"job_{seq:03d}_{safe_name}"
            job_dir = Path(cfg.workspace_dir) / "runs" / job_id
            job_dir.mkdir(parents=True, exist_ok=True)
            log_path = job_dir / "stdout.log"

            tree_sha = compute_workspace_tree_sha256(Path(cfg.workspace_dir))
            rec = JobRecord(
                job_id=job_id,
                name=name,
                command=list(command),
                num_gpus=num_gpus,
                gpu_ids=free_gpus[:num_gpus],
                backend=cfg.backend,
                status="running",
                submitted_at=now,
                started_at=now,
                finished_at=None,
                timeout_seconds=effective_timeout_s,
                workspace_tree_sha256=tree_sha,
                job_dir=str(job_dir),
                log_path=str(log_path),
            )
            jobs.append(rec)
            self._write_jobs_unlocked(jobs)
            self._append_event(
                {
                    "event": "job_admitted",
                    "job_id": job_id,
                    "name": name,
                    "num_gpus": num_gpus,
                    "gpu_ids": rec.gpu_ids,
                    "timeout_seconds": effective_timeout_s,
                    "workspace_tree_sha256": tree_sha,
                    "command": list(command),
                }
            )
            return cfg, rec

    def update_job(
        self,
        job_id: str,
        *,
        status: str | None = None,
        pid: int | None = None,
        external_id: str | None = None,
        exit_code: int | None = None,
        finished_at: float | None = None,
    ) -> JobRecord:
        with self._locked():
            cfg = self.load_config()
            jobs = self._read_jobs_unlocked()
            target: JobRecord | None = None
            for j in jobs:
                if j.job_id == job_id:
                    target = j
                    break
            if target is None:
                raise KeyError(f"Unknown job_id: {job_id}")
            if pid is not None:
                target.pid = pid
            if external_id is not None:
                target.external_id = external_id
            if exit_code is not None:
                target.exit_code = exit_code
            if finished_at is not None:
                target.finished_at = finished_at
            if status is not None:
                target.status = status
            if target.status != "running":
                if target.finished_at is None:
                    target.finished_at = time.time()
                target.billed_ref_h100_gpu_hours = round(
                    self.compute_live_billed_hours(target, cfg, now=target.finished_at), 6
                )
            self._write_jobs_unlocked(jobs)
            if status is not None and status != "running":
                self._append_event(
                    {
                        "event": "job_finalized",
                        "job_id": target.job_id,
                        "status": target.status,
                        "exit_code": target.exit_code,
                        "billed_ref_h100_gpu_hours": target.billed_ref_h100_gpu_hours,
                    }
                )
            return target
