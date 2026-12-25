#!/usr/bin/env python3
"""Unified `fvb` CLI for FaceViTBench GPU gateway, 7-gate verification, and vault evaluation."""

from __future__ import annotations

import argparse
import json
import os
import sys
from pathlib import Path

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
from verify_submission_contract import verify_submission  # noqa: E402


def _state_dir(arg_val: Path | None) -> Path:
    if arg_val is not None:
        return arg_val
    env_dir = os.environ.get("FVB_STATE_DIR")
    if env_dir:
        return Path(env_dir)
    return Path.cwd() / ".fvb_gateway"


def _refresh_all(mgr: GatewayManager) -> None:
    cfg = mgr.load_config()
    backend = get_backend(cfg.backend)
    for j in mgr.list_jobs():
        if j.status == "running":
            backend.refresh(cfg, j, mgr)


def cmd_gpu_init(args: argparse.Namespace) -> int:
    sdir = _state_dir(args.state_dir)
    budget = args.budget_gpu_hours if args.budget_gpu_hours is not None else DEFAULT_TRACK_BUDGET_GPU_HOURS[args.track]
    max_gpus = args.max_gpus if args.max_gpus is not None else DEFAULT_TRACK_MAX_GPUS[args.track]
    total_gpus = args.total_gpus if args.total_gpus is not None else max_gpus
    cfg = GatewayConfig(
        run_id=args.run_id,
        track=args.track,
        workspace_dir=str(args.workspace.resolve()),
        state_dir=str(sdir.resolve()),
        data_readonly_dir=str(args.data_readonly.resolve()),
        backend=args.backend,
        physical_gpu_sku=args.gpu_sku,
        kappa_hw=args.kappa_hw,
        allocated_ref_h100_gpu_hours=budget,
        wall_clock_limit_hours=args.wall_hours,
        max_gpus_per_job=max_gpus,
        total_available_gpus=total_gpus,
    )
    mgr = GatewayManager(sdir)
    mgr.init_session(cfg)
    print(json.dumps(mgr.budget_summary(), indent=2))
    return 0


def cmd_gpu_budget(args: argparse.Namespace) -> int:
    mgr = GatewayManager(_state_dir(args.state_dir))
    _refresh_all(mgr)
    summary = mgr.budget_summary()
    if args.json:
        print(json.dumps(summary, indent=2))
    else:
        print(
            f"Run: {summary['run_id']} | Track: {summary['track']} | Backend: {summary['backend']} "
            f"({summary['physical_gpu_sku']}, kappa_hw={summary['kappa_hw']})"
        )
        print(
            f"GPU Budget : {summary['consumed_ref_h100_gpu_hours']:.4f} / "
            f"{summary['allocated_ref_h100_gpu_hours']:.2f} Ref H100-GPU-h "
            f"(remaining: {summary['remaining_ref_h100_gpu_hours']:.4f} h)"
        )
        print(
            f"Wall Clock : elapsed {summary['wall_clock_elapsed_seconds']:.1f}s | "
            f"remaining {summary['wall_clock_remaining_seconds']:.1f}s"
        )
        print(f"Active Jobs: {summary['active_jobs']} (total launched: {summary['total_jobs_launched']})")
    return 0


def cmd_gpu_run(args: argparse.Namespace) -> int:
    command = list(args.command)
    if command and command[0] == "--":
        command = command[1:]
    if not command:
        print("Error: missing command to execute after --", file=sys.stderr)
        return 2
    mgr = GatewayManager(_state_dir(args.state_dir))
    _refresh_all(mgr)
    try:
        cfg, job = mgr.allocate_job(
            name=args.name,
            command=command,
            num_gpus=args.gpus,
            timeout_minutes=args.timeout,
        )
    except Exception as exc:
        print(f"ADMISSION REJECTED: {exc}", file=sys.stderr)
        return 1
    backend = get_backend(cfg.backend)
    final_job = backend.launch(cfg, job, mgr, wait=args.wait)
    payload = {
        "job_id": final_job.job_id,
        "status": final_job.status,
        "gpu_ids": final_job.gpu_ids,
        "timeout_seconds": final_job.timeout_seconds,
        "job_dir": final_job.job_dir,
        "log_path": final_job.log_path,
        "exit_code": final_job.exit_code,
        "billed_ref_h100_gpu_hours": final_job.billed_ref_h100_gpu_hours,
    }
    print(json.dumps(payload, indent=2))
    if args.wait and final_job.status != "completed":
        return 1
    return 0


def cmd_gpu_status(args: argparse.Namespace) -> int:
    mgr = GatewayManager(_state_dir(args.state_dir))
    _refresh_all(mgr)
    cfg = mgr.load_config()
    jobs = mgr.list_jobs()
    if args.job_id:
        jobs = [j for j in jobs if j.job_id == args.job_id]
        if not jobs:
            print(f"Unknown job_id: {args.job_id}", file=sys.stderr)
            return 1
    rows = []
    for j in jobs:
        rows.append(
            {
                "job_id": j.job_id,
                "name": j.name,
                "status": j.status,
                "num_gpus": j.num_gpus,
                "gpu_ids": j.gpu_ids,
                "exit_code": j.exit_code,
                "billed_ref_h100_gpu_hours": round(mgr.compute_live_billed_hours(j, cfg), 6),
                "log_path": j.log_path,
            }
        )
    if args.json:
        print(json.dumps(rows, indent=2))
    else:
        for r in rows:
            print(
                f"{r['job_id']:24s} | {r['status']:10s} | gpus={r['num_gpus']} "
                f"| billed={r['billed_ref_h100_gpu_hours']:.5f}h | rc={r['exit_code']}"
            )
    return 0


def cmd_gpu_logs(args: argparse.Namespace) -> int:
    mgr = GatewayManager(_state_dir(args.state_dir))
    _refresh_all(mgr)
    job = mgr.get_job(args.job_id)
    if job is None:
        print(f"Unknown job_id: {args.job_id}", file=sys.stderr)
        return 1
    lp = Path(job.log_path)
    if not lp.is_file():
        print("(no log output yet)")
        return 0
    lines = lp.read_text(encoding="utf-8", errors="replace").splitlines()
    for line in lines[-args.tail :]:
        print(line)
    return 0


def cmd_gpu_cancel(args: argparse.Namespace) -> int:
    mgr = GatewayManager(_state_dir(args.state_dir))
    _refresh_all(mgr)
    cfg = mgr.load_config()
    job = mgr.get_job(args.job_id)
    if job is None:
        print(f"Unknown job_id: {args.job_id}", file=sys.stderr)
        return 1
    backend = get_backend(cfg.backend)
    updated = backend.cancel(cfg, job, mgr)
    print(json.dumps({"job_id": updated.job_id, "status": updated.status, "billed_ref_h100_gpu_hours": updated.billed_ref_h100_gpu_hours}, indent=2))
    return 0


def cmd_verify(args: argparse.Namespace) -> int:
    report = verify_submission(
        submission_dir=args.submission_dir,
        track=args.track,
        min_paper_words=args.min_paper_words,
    )
    if args.output_receipt:
        args.output_receipt.parent.mkdir(parents=True, exist_ok=True)
        args.output_receipt.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    for g in report["gates"]:
        badge = "PASS" if g["passed"] else "FAIL"
        print(f"[{badge}] {g['gate_id']}: {g['summary']}")
        for err in g["errors"]:
            print(f"       -> {err}")
    print(f"\nOVERALL: {report['status'].upper()} ({report['gates_passed']}/{report['gates_total']} gates passed)")
    return 0 if report["overall_passed"] else 1


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(prog="fvb", description=__doc__)
    sub = parser.add_subparsers(dest="group", required=True)

    # fvb gpu ...
    gpu_p = sub.add_parser("gpu", help="GPU Compute Gateway commands")
    gpu_p.add_argument("--state-dir", type=Path, default=None, help="Gateway state directory (or FVB_STATE_DIR)")
    gpu_sub = gpu_p.add_subparsers(dest="gpu_cmd", required=True)

    p_init = gpu_sub.add_parser("init", help="Initialize a new benchmark gateway session")
    p_init.add_argument("--run-id", required=True)
    p_init.add_argument("--track", choices=["strict", "open"], required=True)
    p_init.add_argument("--workspace", type=Path, required=True)
    p_init.add_argument("--data-readonly", type=Path, default=Path("/data/readonly"))
    p_init.add_argument("--backend", choices=["local", "docker", "slurm"], default="local")
    p_init.add_argument("--gpu-sku", default="H100-SXM")
    p_init.add_argument("--kappa-hw", type=float, default=1.0)
    p_init.add_argument("--budget-gpu-hours", type=float, default=None)
    p_init.add_argument("--wall-hours", type=float, default=24.0)
    p_init.add_argument("--max-gpus", type=int, default=None)
    p_init.add_argument("--total-gpus", type=int, default=None)
    p_init.set_defaults(func=cmd_gpu_init)

    p_budget = gpu_sub.add_parser("budget", help="Inspect remaining GPU-hours and wall-clock time")
    p_budget.add_argument("--json", action="store_true")
    p_budget.set_defaults(func=cmd_gpu_budget)

    p_run = gpu_sub.add_parser("run", help="Submit an isolated GPU job through the gateway")
    p_run.add_argument("--gpus", type=int, required=True)
    p_run.add_argument("--timeout", type=float, required=True, help="Timeout in minutes")
    p_run.add_argument("--name", required=True)
    p_run.add_argument("--wait", action="store_true", help="Wait synchronously for job completion")
    p_run.add_argument("command", nargs=argparse.REMAINDER)
    p_run.set_defaults(func=cmd_gpu_run)

    p_status = gpu_sub.add_parser("status", help="Inspect active and historical gateway jobs")
    p_status.add_argument("job_id", nargs="?", default=None)
    p_status.add_argument("--json", action="store_true")
    p_status.set_defaults(func=cmd_gpu_status)

    p_logs = gpu_sub.add_parser("logs", help="View stdout/stderr log of a job")
    p_logs.add_argument("job_id")
    p_logs.add_argument("--tail", type=int, default=100)
    p_logs.set_defaults(func=cmd_gpu_logs)

    p_cancel = gpu_sub.add_parser("cancel", help="Terminate an active GPU job")
    p_cancel.add_argument("job_id")
    p_cancel.set_defaults(func=cmd_gpu_cancel)

    # fvb verify ...
    ver_p = sub.add_parser("verify", help="Run the 7-gate anti-leakage & FLOPs verification contract")
    ver_p.add_argument("submission_dir", type=Path)
    ver_p.add_argument("--track", choices=["strict", "open"], required=True)
    ver_p.add_argument("--min-paper-words", type=int, default=1200)
    ver_p.add_argument("--output-receipt", type=Path, default=None)
    ver_p.set_defaults(func=cmd_verify)

    return parser


def main(argv: list[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    return int(args.func(args))


if __name__ == "__main__":
    sys.exit(main())
