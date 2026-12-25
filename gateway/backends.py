"""Pluggable GPU execution backends for `fvb-gateway`: LocalSubprocess, Docker, and Slurm."""

from __future__ import annotations

import os
import re
import shlex
import signal
import subprocess
import time
from pathlib import Path

from .budget import GatewayConfig, GatewayManager, JobRecord


def _pid_alive(pid: int) -> bool:
    try:
        os.kill(pid, 0)
        return True
    except ProcessLookupError:
        return False
    except PermissionError:
        return True


def _terminate_process_group(pid: int, grace_seconds: float = 3.0) -> None:
    try:
        pgid = os.getpgid(pid)
        os.killpg(pgid, signal.SIGTERM)
    except ProcessLookupError:
        return
    except PermissionError:
        try:
            os.kill(pid, signal.SIGTERM)
        except ProcessLookupError:
            return
    deadline = time.time() + grace_seconds
    while time.time() < deadline:
        if not _pid_alive(pid):
            return
        time.sleep(0.1)
    try:
        pgid = os.getpgid(pid)
        os.killpg(pgid, signal.SIGKILL)
    except ProcessLookupError:
        pass
    except PermissionError:
        try:
            os.kill(pid, signal.SIGKILL)
        except ProcessLookupError:
            pass


class BaseBackend:
    def launch(self, cfg: GatewayConfig, job: JobRecord, mgr: GatewayManager, *, wait: bool = False) -> JobRecord:
        raise NotImplementedError

    def refresh(self, cfg: GatewayConfig, job: JobRecord, mgr: GatewayManager) -> JobRecord:
        return job

    def cancel(self, cfg: GatewayConfig, job: JobRecord, mgr: GatewayManager) -> JobRecord:
        raise NotImplementedError


class LocalSubprocessBackend(BaseBackend):
    """Process-group isolated local backend (8-GPU workstation or CPU smoke testing)."""

    def _build_env(self, cfg: GatewayConfig, job: JobRecord) -> dict[str, str]:
        env = os.environ.copy()
        env["FVB_JOB_ID"] = job.job_id
        env["FVB_JOB_DIR"] = job.job_dir
        env["FVB_TRACK"] = cfg.track
        env["FVB_WORKSPACE"] = cfg.workspace_dir
        env["FVB_DATA_READONLY"] = cfg.data_readonly_dir
        env["CUDA_VISIBLE_DEVICES"] = ",".join(str(g) for g in job.gpu_ids)
        return env

    def launch(self, cfg: GatewayConfig, job: JobRecord, mgr: GatewayManager, *, wait: bool = False) -> JobRecord:
        log_path = Path(job.log_path)
        exit_file = Path(job.job_dir) / ".exit_code"
        env = self._build_env(cfg, job)

        if wait:
            with log_path.open("wb") as log_f:
                proc = subprocess.Popen(
                    job.command,
                    cwd=cfg.workspace_dir,
                    env=env,
                    stdout=log_f,
                    stderr=subprocess.STDOUT,
                    start_new_session=True,
                )
                mgr.update_job(job.job_id, pid=proc.pid)
                try:
                    rc = proc.wait(timeout=job.timeout_seconds)
                    exit_file.write_text(str(rc), encoding="utf-8")
                    status = "completed" if rc == 0 else "failed"
                    return mgr.update_job(job.job_id, status=status, exit_code=rc, finished_at=time.time())
                except subprocess.TimeoutExpired:
                    _terminate_process_group(proc.pid)
                    proc.wait(timeout=5)
                    exit_file.write_text("124", encoding="utf-8")
                    return mgr.update_job(job.job_id, status="timeout", exit_code=124, finished_at=time.time())

        # Detached wrapper writes exact exit code cleanly to .exit_code so status polling is exact
        quoted_cmd = " ".join(shlex.quote(arg) for arg in job.command)
        wrapper = f"{quoted_cmd}; rc=$?; printf '%s' \"$rc\" > {shlex.quote(str(exit_file))}; exit $rc"
        with log_path.open("wb") as log_f:
            proc = subprocess.Popen(
                ["/bin/sh", "-c", wrapper],
                cwd=cfg.workspace_dir,
                env=env,
                stdout=log_f,
                stderr=subprocess.STDOUT,
                start_new_session=True,
            )
        return mgr.update_job(job.job_id, pid=proc.pid)

    def refresh(self, cfg: GatewayConfig, job: JobRecord, mgr: GatewayManager) -> JobRecord:
        if job.status != "running":
            return job
        exit_file = Path(job.job_dir) / ".exit_code"
        now = time.time()
        if exit_file.is_file():
            rc = int(exit_file.read_text(encoding="utf-8").strip() or "1")
            status = "completed" if rc == 0 else "failed"
            return mgr.update_job(job.job_id, status=status, exit_code=rc, finished_at=now)
        if now - job.started_at >= job.timeout_seconds:
            if job.pid is not None:
                _terminate_process_group(job.pid)
            return mgr.update_job(job.job_id, status="timeout", exit_code=124, finished_at=now)
        if job.pid is not None and not _pid_alive(job.pid):
            return mgr.update_job(job.job_id, status="failed", exit_code=-1, finished_at=now)
        return job

    def cancel(self, cfg: GatewayConfig, job: JobRecord, mgr: GatewayManager) -> JobRecord:
        if job.status != "running":
            return job
        if job.pid is not None:
            _terminate_process_group(job.pid)
        return mgr.update_job(job.job_id, status="cancelled", exit_code=-15, finished_at=time.time())


class DockerContainerBackend(BaseBackend):
    """Container-isolated GPU backend enforcing read-only data mounts and Strict no-network policy."""

    def build_docker_command(self, cfg: GatewayConfig, job: JobRecord) -> list[str]:
        gpu_spec = f"device={','.join(str(g) for g in job.gpu_ids)}"
        cmd = [
            "docker",
            "run",
            "--rm",
            "--name",
            f"fvb_{cfg.run_id}_{job.job_id}",
            "--label",
            f"fvb.job_id={job.job_id}",
            "--gpus",
            gpu_spec,
            "--shm-size=32g",
            "-v",
            f"{cfg.workspace_dir}:/workspace:rw",
            "-v",
            f"{cfg.data_readonly_dir}:/data/readonly:ro",
            "-w",
            "/workspace",
            "-e",
            f"FVB_JOB_ID={job.job_id}",
            "-e",
            f"FVB_JOB_DIR=/workspace/runs/{job.job_id}",
            "-e",
            f"FVB_TRACK={cfg.track}",
        ]
        if cfg.track == "strict":
            cmd.extend(["--network", "none"])
        cmd.append(cfg.docker_image)
        cmd.extend(job.command)
        return cmd

    def launch(self, cfg: GatewayConfig, job: JobRecord, mgr: GatewayManager, *, wait: bool = False) -> JobRecord:
        docker_cmd = self.build_docker_command(cfg, job)
        cname = f"fvb_{cfg.run_id}_{job.job_id}"
        log_path = Path(job.log_path)
        with log_path.open("wb") as log_f:
            proc = subprocess.Popen(
                docker_cmd,
                stdout=log_f,
                stderr=subprocess.STDOUT,
                start_new_session=True,
            )
            mgr.update_job(job.job_id, pid=proc.pid, external_id=cname)
            if not wait:
                return mgr.get_job(job.job_id) or job
            try:
                rc = proc.wait(timeout=job.timeout_seconds)
                status = "completed" if rc == 0 else "failed"
                return mgr.update_job(job.job_id, status=status, exit_code=rc, finished_at=time.time())
            except subprocess.TimeoutExpired:
                subprocess.run(["docker", "rm", "-f", cname], check=False, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
                return mgr.update_job(job.job_id, status="timeout", exit_code=124, finished_at=time.time())

    def cancel(self, cfg: GatewayConfig, job: JobRecord, mgr: GatewayManager) -> JobRecord:
        if job.external_id:
            subprocess.run(["docker", "rm", "-f", job.external_id], check=False, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        return mgr.update_job(job.job_id, status="cancelled", exit_code=-15, finished_at=time.time())


class SlurmBackend(BaseBackend):
    """Multi-node Slurm cluster backend (`sbatch` / `squeue` / `scancel`)."""

    def render_sbatch_script(self, cfg: GatewayConfig, job: JobRecord) -> str:
        minutes = max(1, (job.timeout_seconds + 59) // 60)
        quoted = " ".join(shlex.quote(arg) for arg in job.command)
        return (
            "#!/usr/bin/env bash\n"
            f"#SBATCH --job-name=fvb_{job.job_id}\n"
            f"#SBATCH --partition={cfg.slurm_partition}\n"
            f"#SBATCH --gres=gpu:{job.num_gpus}\n"
            f"#SBATCH --time={minutes}\n"
            f"#SBATCH --output={job.log_path}\n"
            f"#SBATCH --error={job.log_path}\n"
            "set -euo pipefail\n"
            f"export FVB_JOB_ID={shlex.quote(job.job_id)}\n"
            f"export FVB_JOB_DIR={shlex.quote(job.job_dir)}\n"
            f"export FVB_TRACK={shlex.quote(cfg.track)}\n"
            f"cd {shlex.quote(cfg.workspace_dir)}\n"
            f"exec {quoted}\n"
        )

    def launch(self, cfg: GatewayConfig, job: JobRecord, mgr: GatewayManager, *, wait: bool = False) -> JobRecord:
        script_path = Path(job.job_dir) / "submit.sbatch"
        script_path.write_text(self.render_sbatch_script(cfg, job), encoding="utf-8")
        proc = subprocess.run(["sbatch", str(script_path)], check=True, capture_output=True, text=True)
        match = re.search(r"Submitted batch job\s+(\d+)", proc.stdout)
        slurm_id = match.group(1) if match else proc.stdout.strip()
        return mgr.update_job(job.job_id, external_id=slurm_id)

    def cancel(self, cfg: GatewayConfig, job: JobRecord, mgr: GatewayManager) -> JobRecord:
        if job.external_id:
            subprocess.run(["scancel", job.external_id], check=False, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        return mgr.update_job(job.job_id, status="cancelled", exit_code=-15, finished_at=time.time())


def get_backend(name: str) -> BaseBackend:
    if name == "local":
        return LocalSubprocessBackend()
    if name == "docker":
        return DockerContainerBackend()
    if name == "slurm":
        return SlurmBackend()
    raise ValueError(f"Unknown gateway backend: {name!r}")
