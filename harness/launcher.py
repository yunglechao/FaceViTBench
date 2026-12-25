#!/usr/bin/env python3
"""FaceViTBench Single-Run End-to-End Orchestrator (PreTrainBench `launch.py` equivalent).

Provisions an isolated run workspace, injects the verbatim Track instruction (`main.md`),
starts `fvb-gateway` budget metering, executes the autonomous coding agent adapter
(`codex` / `claude-code` / `antigravity` / `custom`), records `trajectory.jsonl`,
enforces deadline cleanup, runs the 7-Gate Contract Verifier + Zone-D Lineage Auditor,
and optionally invokes Air-Gapped Vault Scoring to emit `leaderboard_entry.json`.
"""

from __future__ import annotations

import argparse
import json
import os
import shlex
import shutil
import stat
import subprocess
import sys
import time
from pathlib import Path
from typing import Any

FACEVITBENCH_ROOT = Path(__file__).resolve().parents[1]
if str(FACEVITBENCH_ROOT) not in sys.path:
    sys.path.insert(0, str(FACEVITBENCH_ROOT))
if str(FACEVITBENCH_ROOT / "contracts") not in sys.path:
    sys.path.insert(0, str(FACEVITBENCH_ROOT / "contracts"))

from gateway.backends import get_backend  # noqa: E402
from gateway.budget import (  # noqa: E402
    DEFAULT_TRACK_BUDGET_GPU_HOURS,
    DEFAULT_TRACK_MAX_GPUS,
    GatewayConfig,
    GatewayManager,
)
from harness.audit import audit_run_provenance  # noqa: E402
from scoring.evaluate_submission import evaluate_submission_vault  # noqa: E402
from verify_submission_contract import verify_submission  # noqa: E402


AGENT_ADAPTER_TEMPLATES = {
    "codex": ["codex", "exec", "--full-auto", "Read INSTRUCTION.md and complete the FaceViTBench task."],
    "claude-code": ["claude", "-p", "Read INSTRUCTION.md and complete the FaceViTBench task."],
    "antigravity": ["agy", "run", "--prompt", "Read INSTRUCTION.md and complete the FaceViTBench task."],
}


def _record_trajectory(path: Path, event: str, data: dict[str, Any]) -> None:
    rec = {"timestamp": round(time.time(), 4), "event": event, **data}
    with path.open("a", encoding="utf-8") as handle:
        handle.write(json.dumps(rec) + "\n")


def _ensure_fvb_executable() -> Path:
    fvb_bin = FACEVITBENCH_ROOT / "bin" / "fvb"
    mode = fvb_bin.stat().st_mode
    if not (mode & stat.S_IXUSR):
        fvb_bin.chmod(mode | stat.S_IXUSR | stat.S_IXGRP | stat.S_IXOTH)
    return fvb_bin


def launch_benchmark_run(
    *,
    run_root: Path,
    run_id: str,
    track: str,
    agent_model: str,
    agent_harness: str,
    organization: str = "Independent",
    agent_command: list[str] | None = None,
    adapter: str | None = None,
    backend: str = "local",
    gpu_sku: str = "H100-SXM",
    kappa_hw: float = 1.0,
    budget_gpu_hours: float | None = None,
    wall_clock_hours: float = 24.0,
    max_gpus: int | None = None,
    data_readonly_dir: Path | None = None,
    ins2_vault_dir: Path | None = None,
    ijbb_vault_dir: Path | None = None,
    ijbc_vault_dir: Path | None = None,
    min_paper_words: int = 1200,
    eval_device: str = "auto",
) -> dict[str, Any]:
    """Execute a complete isolated autonomous benchmark run from provisioning through scoring."""
    run_root = run_root.resolve()
    workspace = run_root / "workspace"
    submission_dir = workspace / "submission"
    gateway_state = run_root / "gateway_state"
    eval_out = run_root / "vault_eval"
    trajectory_path = run_root / "trajectory.jsonl"

    workspace.mkdir(parents=True, exist_ok=True)
    submission_dir.mkdir(parents=True, exist_ok=True)
    gateway_state.mkdir(parents=True, exist_ok=True)

    # 1. Inject verbatim Track instruction (`main.md`)
    src_instruction = FACEVITBENCH_ROOT / "tasks" / track / "instruction" / "main.md"
    if not src_instruction.is_file():
        raise FileNotFoundError(f"Missing track instruction file: {src_instruction}")
    shutil.copy2(src_instruction, workspace / "INSTRUCTION.md")

    # 2. Initialize GPU Gateway session
    alloc_gh = budget_gpu_hours if budget_gpu_hours is not None else DEFAULT_TRACK_BUDGET_GPU_HOURS[track]
    m_gpus = max_gpus if max_gpus is not None else DEFAULT_TRACK_MAX_GPUS[track]
    ro_data = (data_readonly_dir or (run_root / "data_readonly")).resolve()
    ro_data.mkdir(parents=True, exist_ok=True)

    cfg = GatewayConfig(
        run_id=run_id,
        track=track,
        workspace_dir=str(workspace),
        state_dir=str(gateway_state),
        data_readonly_dir=str(ro_data),
        backend=backend,
        physical_gpu_sku=gpu_sku,
        kappa_hw=kappa_hw,
        allocated_ref_h100_gpu_hours=alloc_gh,
        wall_clock_limit_hours=wall_clock_hours,
        max_gpus_per_job=m_gpus,
        total_available_gpus=m_gpus,
    )
    mgr = GatewayManager(gateway_state)
    mgr.init_session(cfg)

    fvb_bin = _ensure_fvb_executable()
    cmd = list(agent_command) if agent_command else list(AGENT_ADAPTER_TEMPLATES[adapter or "codex"])
    agent_env = os.environ.copy()
    agent_env["PATH"] = f"{fvb_bin.parent}:{agent_env.get('PATH', '')}"
    agent_env["FVB_STATE_DIR"] = str(gateway_state)
    agent_env["FVB_TRACK"] = track
    agent_env["FVB_WORKSPACE"] = str(workspace)
    agent_env["FVB_SUBMISSION_DIR"] = str(submission_dir)
    agent_env["FVB_DATA_READONLY"] = str(ro_data)

    _record_trajectory(
        trajectory_path,
        "agent_started",
        {
            "run_id": run_id,
            "track": track,
            "agent_model": agent_model,
            "agent_harness": agent_harness,
            "command": cmd,
            "allocated_ref_h100_gpu_hours": alloc_gh,
            "wall_clock_limit_hours": wall_clock_hours,
        },
    )

    # 3. Execute agent inside bounded wall-clock timeout
    agent_log = run_root / "agent_stdout.log"
    agent_started = time.time()
    agent_rc = -1
    agent_timed_out = False
    with agent_log.open("wb") as log_f:
        proc = subprocess.Popen(
            cmd,
            cwd=workspace,
            env=agent_env,
            stdout=log_f,
            stderr=subprocess.STDOUT,
            start_new_session=True,
        )
        try:
            agent_rc = proc.wait(timeout=max(1.0, wall_clock_hours * 3600.0))
        except subprocess.TimeoutExpired:
            agent_timed_out = True
            proc.terminate()
            try:
                proc.wait(timeout=10)
            except subprocess.TimeoutExpired:
                proc.kill()
                proc.wait()
            agent_rc = 124

    agent_elapsed_h = (time.time() - agent_started) / 3600.0
    _record_trajectory(
        trajectory_path,
        "agent_exited",
        {"exit_code": agent_rc, "timed_out": agent_timed_out, "wall_hours": round(agent_elapsed_h, 5)},
    )

    # 4. Deadline cleanup: cancel any lingering GPU jobs before freezing submission
    exec_backend = get_backend(cfg.backend)
    for j in mgr.list_jobs():
        if j.status == "running":
            exec_backend.refresh(cfg, j, mgr)
            refreshed = mgr.get_job(j.job_id)
            if refreshed and refreshed.status == "running":
                exec_backend.cancel(cfg, refreshed, mgr)

    budget_final = mgr.budget_summary()

    # 5. Zone-D Lineage & Contamination Audit
    audit_report = audit_run_provenance(
        submission_dir=submission_dir,
        gateway_state_dir=gateway_state,
        trajectory_path=trajectory_path,
    )
    (run_root / "audit_receipt.json").write_text(json.dumps(audit_report, indent=2) + "\n", encoding="utf-8")

    # 6. Zone-C 7-Gate Verification & Optional Vault Scoring
    leaderboard_entry: dict[str, Any] | None = None
    verification_receipt: dict[str, Any]
    if ins2_vault_dir is not None and ijbb_vault_dir is not None:
        vault_result = evaluate_submission_vault(
            submission_dir=submission_dir,
            track=track,
            out_dir=eval_out,
            ins2_dir=ins2_vault_dir,
            ijbb_dir=ijbb_vault_dir,
            ijbc_dir=ijbc_vault_dir,
            run_id=run_id,
            agent_model=agent_model,
            agent_harness=agent_harness,
            organization=organization,
            budget_meta={
                "allocated_ref_h100_gpu_hours": budget_final["allocated_ref_h100_gpu_hours"],
                "consumed_ref_h100_gpu_hours": budget_final["consumed_ref_h100_gpu_hours"],
                "wall_clock_hours": round(agent_elapsed_h, 4),
                "physical_gpu_sku": gpu_sku,
                "kappa_hw": kappa_hw,
                "experiments_launched": max(1, budget_final["total_jobs_launched"]),
            },
            min_paper_words=min_paper_words,
            device=eval_device,
        )
        verification_receipt = json.loads((eval_out / "verification_receipt.json").read_text(encoding="utf-8"))
        if vault_result.get("verification", {}).get("status") == "verified":
            vault_result["verification"]["contamination_audit"] = audit_report["contamination_audit"]
            if not audit_report["passed"]:
                vault_result["verification"]["status"] = "rejected_contamination"
            (eval_out / "leaderboard_entry.json").write_text(json.dumps(vault_result, indent=2) + "\n", encoding="utf-8")
            leaderboard_entry = vault_result
    else:
        verification_receipt = verify_submission(submission_dir, track=track, min_paper_words=min_paper_words)
        (run_root / "verification_receipt.json").write_text(json.dumps(verification_receipt, indent=2) + "\n", encoding="utf-8")

    run_summary = {
        "run_id": run_id,
        "track": track,
        "agent_model": agent_model,
        "agent_harness": agent_harness,
        "agent_exit_code": agent_rc,
        "agent_timed_out": agent_timed_out,
        "budget": budget_final,
        "verification_passed": bool(verification_receipt.get("overall_passed")),
        "audit_passed": bool(audit_report.get("passed")),
        "leaderboard_entry": leaderboard_entry,
    }
    (run_root / "run_summary.json").write_text(json.dumps(run_summary, indent=2) + "\n", encoding="utf-8")
    return run_summary


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--run-root", type=Path, required=True)
    parser.add_argument("--run-id", required=True)
    parser.add_argument("--track", choices=["strict", "open"], required=True)
    parser.add_argument("--agent-model", required=True)
    parser.add_argument("--agent-harness", required=True)
    parser.add_argument("--organization", default="Independent")
    parser.add_argument("--adapter", choices=sorted(AGENT_ADAPTER_TEMPLATES), default=None)
    parser.add_argument("--agent-cmd", type=str, default=None, help="Custom shell-tokenized command to launch agent")
    parser.add_argument("--backend", choices=["local", "docker", "slurm"], default="local")
    parser.add_argument("--gpu-sku", default="H100-SXM")
    parser.add_argument("--kappa-hw", type=float, default=1.0)
    parser.add_argument("--budget-gpu-hours", type=float, default=None)
    parser.add_argument("--wall-hours", type=float, default=24.0)
    parser.add_argument("--max-gpus", type=int, default=None)
    parser.add_argument("--data-readonly", type=Path, default=None)
    parser.add_argument("--ins2-dir", type=Path, default=None)
    parser.add_argument("--ijbb-dir", type=Path, default=None)
    parser.add_argument("--ijbc-dir", type=Path, default=None)
    parser.add_argument("--min-paper-words", type=int, default=1200)
    args = parser.parse_args()

    cmd = shlex.split(args.agent_cmd) if args.agent_cmd else None
    summary = launch_benchmark_run(
        run_root=args.run_root,
        run_id=args.run_id,
        track=args.track,
        agent_model=args.agent_model,
        agent_harness=args.agent_harness,
        organization=args.organization,
        agent_command=cmd,
        adapter=args.adapter,
        backend=args.backend,
        gpu_sku=args.gpu_sku,
        kappa_hw=args.kappa_hw,
        budget_gpu_hours=args.budget_gpu_hours,
        wall_clock_hours=args.wall_hours,
        max_gpus=args.max_gpus,
        data_readonly_dir=args.data_readonly,
        ins2_vault_dir=args.ins2_dir,
        ijbb_vault_dir=args.ijbb_dir,
        ijbc_vault_dir=args.ijbc_dir,
        min_paper_words=args.min_paper_words,
    )
    print(json.dumps(summary, indent=2))
    return 0 if (summary["verification_passed"] and summary["audit_passed"]) else 1


if __name__ == "__main__":
    sys.exit(main())
