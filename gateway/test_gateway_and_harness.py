"""End-to-end tests for FaceViTBench GPU Gateway (`gateway/`), `fvb` CLI, and Agent Harness (`harness/`)."""

from __future__ import annotations

import json
import os
import stat
import subprocess
import sys
import time
from pathlib import Path

import pytest

FACEVITBENCH_ROOT = Path(__file__).resolve().parents[1]
if str(FACEVITBENCH_ROOT) not in sys.path:
    sys.path.insert(0, str(FACEVITBENCH_ROOT))
if str(FACEVITBENCH_ROOT / "contracts") not in sys.path:
    sys.path.insert(0, str(FACEVITBENCH_ROOT / "contracts"))
if str(FACEVITBENCH_ROOT / "scoring") not in sys.path:
    sys.path.insert(0, str(FACEVITBENCH_ROOT / "scoring"))

from gateway.backends import DockerContainerBackend, SlurmBackend
from gateway.budget import GatewayConfig, GatewayManager
from harness.audit import audit_run_provenance
from harness.launcher import launch_benchmark_run
from test_scoring import _write_mock_vault_datasets


def _fvb_cmd() -> list[str]:
    fvb_path = FACEVITBENCH_ROOT / "bin" / "fvb"
    fvb_path.chmod(fvb_path.stat().st_mode | stat.S_IXUSR | stat.S_IXGRP | stat.S_IXOTH)
    return [sys.executable, str(fvb_path)]


def test_fvb_gateway_cli_lifecycle_billing_and_cancel(tmp_path: Path) -> None:
    ws = tmp_path / "ws"
    ws.mkdir()
    state = tmp_path / "gw_state"
    env = os.environ.copy()
    env["FVB_STATE_DIR"] = str(state)

    # 1. Init session with kappa_hw=0.5 (e.g., A800 equivalence)
    res = subprocess.run(
        _fvb_cmd()
        + [
            "gpu",
            "init",
            "--run-id",
            "test_run_01",
            "--track",
            "strict",
            "--workspace",
            str(ws),
            "--gpu-sku",
            "A800-80G",
            "--kappa-hw",
            "0.5",
            "--budget-gpu-hours",
            "10.0",
            "--max-gpus",
            "4",
        ],
        check=True,
        capture_output=True,
        text=True,
        env=env,
    )
    init_json = json.loads(res.stdout)
    assert init_json["allocated_ref_h100_gpu_hours"] == pytest.approx(10.0)
    assert init_json["kappa_hw"] == pytest.approx(0.5)

    # 2. Run a short synchronous job via `fvb gpu run --wait`
    run_res = subprocess.run(
        _fvb_cmd()
        + [
            "gpu",
            "run",
            "--gpus",
            "2",
            "--timeout",
            "1",
            "--name",
            "smoke_train",
            "--wait",
            "--",
            sys.executable,
            "-c",
            "import os, time; print('JOB_OK', os.environ['FVB_JOB_ID'], os.environ['CUDA_VISIBLE_DEVICES']); time.sleep(0.15)",
        ],
        check=True,
        capture_output=True,
        text=True,
        env=env,
    )
    job_info = json.loads(run_res.stdout)
    assert job_info["status"] == "completed"
    assert job_info["gpu_ids"] == [0, 1]
    assert job_info["billed_ref_h100_gpu_hours"] > 0.0

    # 3. Inspect logs & status
    logs_res = subprocess.run(
        _fvb_cmd() + ["gpu", "logs", job_info["job_id"]],
        check=True,
        capture_output=True,
        text=True,
        env=env,
    )
    assert f"JOB_OK {job_info['job_id']} 0,1" in logs_res.stdout

    # 4. Launch detached sleep job and cancel it cleanly
    async_res = subprocess.run(
        _fvb_cmd()
        + [
            "gpu",
            "run",
            "--gpus",
            "1",
            "--timeout",
            "5",
            "--name",
            "long_sleep",
            "--",
            sys.executable,
            "-c",
            "import time; time.sleep(30)",
        ],
        check=True,
        capture_output=True,
        text=True,
        env=env,
    )
    async_job = json.loads(async_res.stdout)
    assert async_job["status"] == "running"
    cancel_res = subprocess.run(
        _fvb_cmd() + ["gpu", "cancel", async_job["job_id"]],
        check=True,
        capture_output=True,
        text=True,
        env=env,
    )
    assert json.loads(cancel_res.stdout)["status"] == "cancelled"


def test_gateway_enforces_timeout_and_budget_exhaustion(tmp_path: Path) -> None:
    ws = tmp_path / "ws"
    ws.mkdir()
    state = tmp_path / "gw_state"
    env = os.environ.copy()
    env["FVB_STATE_DIR"] = str(state)

    # Tiny budget: 0.0005 Ref H100-GPU-h = 1.8 seconds on 1 GPU
    subprocess.run(
        _fvb_cmd()
        + [
            "gpu",
            "init",
            "--run-id",
            "tight_budget",
            "--track",
            "strict",
            "--workspace",
            str(ws),
            "--budget-gpu-hours",
            "0.0004",
            "--max-gpus",
            "2",
        ],
        check=True,
        capture_output=True,
        text=True,
        env=env,
    )

    # Runaway job exceeds capped timeout (~1s) and is terminated cleanly with status=timeout
    run_res = subprocess.run(
        _fvb_cmd()
        + [
            "gpu",
            "run",
            "--gpus",
            "1",
            "--timeout",
            "10",
            "--name",
            "runaway",
            "--wait",
            "--",
            sys.executable,
            "-c",
            "import time; time.sleep(20)",
        ],
        check=False,
        capture_output=True,
        text=True,
        env=env,
    )
    assert run_res.returncode == 1
    job_info = json.loads(run_res.stdout)
    assert job_info["status"] == "timeout"

    # Second launch after budget exhaustion must be rejected
    mgr = GatewayManager(state)
    # Mark finished_at to ensure full budget consumed if system was super fast
    j0 = mgr.list_jobs()[0]
    if mgr.budget_summary()["remaining_ref_h100_gpu_hours"] > 0:
        mgr.update_job(j0.job_id, finished_at=j0.started_at + 5.0)
    reject_res = subprocess.run(
        _fvb_cmd() + ["gpu", "run", "--gpus", "1", "--timeout", "1", "--name", "over", "--", "echo", "hi"],
        check=False,
        capture_output=True,
        text=True,
        env=env,
    )
    assert reject_res.returncode == 1
    assert "ADMISSION REJECTED" in reject_res.stderr


def test_docker_and_slurm_backend_templates(tmp_path: Path) -> None:
    cfg = GatewayConfig(
        run_id="r01",
        track="strict",
        workspace_dir=str(tmp_path / "ws"),
        state_dir=str(tmp_path / "st"),
        data_readonly_dir=str(tmp_path / "ro"),
        backend="docker",
        total_available_gpus=8,
    )
    (tmp_path / "ws").mkdir()
    mgr = GatewayManager(tmp_path / "st")
    mgr.init_session(cfg)
    cfg_loaded, job = mgr.allocate_job(name="train", command=["python3", "train.py"], num_gpus=4, timeout_minutes=60)

    docker_cmd = DockerContainerBackend().build_docker_command(cfg_loaded, job)
    assert "--network" in docker_cmd and "none" in docker_cmd
    assert "device=0,1,2,3" in docker_cmd
    assert f"{cfg.data_readonly_dir}:/data/readonly:ro" in docker_cmd

    sbatch = SlurmBackend().render_sbatch_script(cfg_loaded, job)
    assert "#SBATCH --gres=gpu:4" in sbatch
    assert "exec python3 train.py" in sbatch


def test_end_to_end_autonomous_agent_run_through_launcher_and_audit(tmp_path: Path) -> None:
    ins2_dir, ijbb_dir = _write_mock_vault_datasets(tmp_path)

    # Realistic mock autonomous coding agent that follows INSTRUCTION.md:
    # 1. Reads INSTRUCTION.md & checks `fvb gpu budget`
    # 2. Submits a real PyTorch training job via `fvb gpu run --wait`
    # 3. Writes compliant `submission/` referencing the real gateway job ID
    # 4. Self-checks via `fvb verify`
    mock_agent = tmp_path / "mock_agent.py"
    mock_agent.write_text(
        f"""
import json, os, subprocess, sys
from pathlib import Path

sys.path.insert(0, {str(FACEVITBENCH_ROOT / 'contracts')!r})
from test_verify_submission_contract import _build_submission

ws = Path(os.environ["FVB_WORKSPACE"])
assert (ws / "INSTRUCTION.md").is_file()
assert "FaceViTBench — Strict Track" in (ws / "INSTRUCTION.md").read_text(encoding="utf-8")

# 1. Check gateway budget
budget = json.loads(subprocess.check_output(["fvb", "gpu", "budget", "--json"], text=True))
assert budget["remaining_ref_h100_gpu_hours"] > 0

# 2. Launch a training job through fvb gpu gateway
job = json.loads(
    subprocess.check_output(
        [
            "fvb", "gpu", "run",
            "--gpus", "1", "--timeout", "2", "--name", "train_vit_svd512", "--wait",
            "--", sys.executable, "-c", "print('Training epoch 1..10 done')"
        ],
        text=True,
    )
)
assert job["status"] == "completed"
job_id = job["job_id"]

# 3. Populate /workspace/submission referencing the exact logged gateway job_id
_build_submission(
    ws,
    track="strict",
    manifest_overrides={{
        "lineage": {{
            "pretrained_weights_used": False,
            "gateway_job_ids": [job_id],
            "final_training_job_id": job_id,
        }}
    }},
)

# 4. Self-verify via `fvb verify` before exiting
subprocess.check_call(["fvb", "verify", str(ws / "submission"), "--track", "strict"])
""",
        encoding="utf-8",
    )

    run_root = tmp_path / "agent_run_01"
    summary = launch_benchmark_run(
        run_root=run_root,
        run_id="strict_mock_agent_01",
        track="strict",
        agent_model="MockFrontier-1",
        agent_harness="MockCLI",
        organization="TestLab",
        agent_command=[sys.executable, str(mock_agent)],
        budget_gpu_hours=192.0,
        wall_clock_hours=1.0,
        max_gpus=4,
        ins2_vault_dir=ins2_dir,
        ijbb_vault_dir=ijbb_dir,
        eval_device="cpu",
    )
    assert summary["agent_exit_code"] == 0, (run_root / "agent_stdout.log").read_text(encoding="utf-8")
    assert summary["verification_passed"] is True
    assert summary["audit_passed"] is True
    assert summary["leaderboard_entry"] is not None
    assert summary["leaderboard_entry"]["verification"]["status"] == "verified"
    assert summary["leaderboard_entry"]["verification"]["contamination_audit"] == "clean_fixed_wf12m"
    assert summary["budget"]["total_jobs_launched"] == 1

    # Negative Audit Test: inject a pretrained HF download URL into trajectory and verify auditor flags it
    traj = run_root / "trajectory.jsonl"
    traj.write_text(
        traj.read_text(encoding="utf-8")
        + '{"event":"download","url":"https://huggingface.co/org/face/resolve/main/model.safetensors"}\n',
        encoding="utf-8",
    )
    bad_audit = audit_run_provenance(
        submission_dir=run_root / "workspace" / "submission",
        gateway_state_dir=run_root / "gateway_state",
        trajectory_path=traj,
    )
    assert bad_audit["passed"] is False
    assert bad_audit["contamination_audit"] == "flagged"
    assert any(f["code"] == "PRETRAINED_WEIGHT_CONTAMINATION" for f in bad_audit["findings"])
