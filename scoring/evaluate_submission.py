#!/usr/bin/env python3
"""FaceViTBench Air-Gapped Evaluation Vault (`fvb-vault`) End-to-End Scorer.

Workflow:
  1. Execute the 7-Gate Anti-Leakage & Batch-Independence Contract Verifier.
     Abort immediately with `status="rejected_contract"` if any gate fails.
  2. Extract [N, 512] float32 unit embeddings from `FaceEmbedder.embed_aligned_rgb`
     over mounted Public Suite (IJB-B + optional IJB-C / stress sets) and Private
     INS2 Vault datasets (or hash-bound pre-extracted features in audit mode).
  3. Compute exact int64 INS2 TAR@FAR (1e-8..1e-2) + 1:N Rank-1/5, canonical
     IJB-B/C template verification, D0 Tail Geometry Autopsy, PublicScore, and
     anti-seesaw composite FVB-Score.
  4. Emit `verification_receipt.json`, `evaluation_report.json`, and a schema-valid
     `leaderboard_entry.json` ready for facevitbench.org ingestion.
"""

from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import importlib.util
import json
import sys
import time
from pathlib import Path
from typing import Any

import numpy as np
import torch
import torch.nn.functional as F

FACEVITBENCH_ROOT = Path(__file__).resolve().parents[1]
if str(FACEVITBENCH_ROOT / "contracts") not in sys.path:
    sys.path.insert(0, str(FACEVITBENCH_ROOT / "contracts"))
if str(FACEVITBENCH_ROOT) not in sys.path:
    sys.path.insert(0, str(FACEVITBENCH_ROOT))

from verify_submission_contract import sha256_file, verify_submission  # noqa: E402
from scoring.d0_autopsy import run_d0_tail_autopsy  # noqa: E402
from scoring.metrics_ijb import evaluate_ijb_verification  # noqa: E402
from scoring.metrics_ins2 import evaluate_ins2_features, read_ins2_protocol  # noqa: E402


def compute_fvb_scores(
    *,
    ins2_tar_1e7_pct: float,
    ins2_tar_1e8_pct: float,
    ijbb_tar_1e5_pct: float,
    ijbc_tar_1e5_pct: float | None = None,
) -> tuple[float, float]:
    """Compute canonical PublicScore and joint anti-seesaw FVB-Score (percentage points 0..100)."""
    public_score = (
        0.50 * ijbb_tar_1e5_pct + 0.50 * ijbc_tar_1e5_pct
        if ijbc_tar_1e5_pct is not None
        else ijbb_tar_1e5_pct
    )
    fvb_score = 0.50 * ins2_tar_1e7_pct + 0.20 * ins2_tar_1e8_pct + 0.30 * public_score
    return round(public_score, 4), round(fvb_score, 4)


def _load_embedder(submission_dir: Path, device: str) -> Any:
    embedder_path = submission_dir / "embedder.py"
    mod_name = f"_fvb_eval_{hashlib.md5(str(submission_dir).encode()).hexdigest()[:10]}"
    spec = importlib.util.spec_from_file_location(mod_name, embedder_path)
    if spec is None or spec.loader is None:
        raise RuntimeError(f"Failed to load {embedder_path}")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module.FaceEmbedder.from_submission_dir(submission_dir, device=device)


@torch.inference_mode()
def extract_embeddings_from_array(
    embedder: Any,
    images_rgb_uint8: np.ndarray,
    *,
    batch_size: int = 128,
    device: str = "cpu",
) -> np.ndarray:
    """Extract [N, 512] float32 unit-L2 embeddings from a [N, 3, H, W] uint8 RGB array/memmap."""
    if images_rgb_uint8.ndim != 4 or images_rgb_uint8.shape[1] != 3 or images_rgb_uint8.dtype != np.uint8:
        raise ValueError(
            f"Expected uint8 [N, 3, H, W] aligned RGB crops, got shape={images_rgb_uint8.shape}, dtype={images_rgb_uint8.dtype}"
        )
    n = int(images_rgb_uint8.shape[0])
    out = np.empty((n, 512), dtype=np.float32)
    run_dev = torch.device(device)
    for start in range(0, n, batch_size):
        end = min(start + batch_size, n)
        batch = torch.as_tensor(np.array(images_rgb_uint8[start:end], copy=True), dtype=torch.uint8, device=run_dev)
        emb = embedder.embed_aligned_rgb(batch)
        if tuple(emb.shape) != (end - start, 512) or emb.dtype != torch.float32 or not bool(torch.isfinite(emb).all()):
            raise RuntimeError(f"Embedder violated output contract on batch [{start}:{end}]")
        emb = F.normalize(emb, p=2, dim=1)
        out[start:end] = emb.detach().cpu().numpy()
    return out


def _tar_pct_by_far(tar_rows: list[dict[str, Any]], target_far: float) -> float:
    for row in tar_rows:
        if abs(float(row["target_far"]) - target_far) <= target_far * 1e-6:
            return round(float(row["tar"]) * 100.0, 4)
    raise KeyError(f"Operating point FAR={target_far} missing from INS2 metrics")


def evaluate_submission_vault(
    *,
    submission_dir: Path,
    track: str,
    out_dir: Path,
    ins2_dir: Path,
    ijbb_dir: Path,
    ijbc_dir: Path | None = None,
    run_id: str | None = None,
    agent_model: str = "Unknown Model",
    agent_harness: str = "Unknown Harness",
    organization: str = "Independent",
    budget_meta: dict[str, Any] | None = None,
    batch_size: int = 128,
    device: str = "auto",
    min_paper_words: int = 1200,
    ins2_bins: int = 200001,
) -> dict[str, Any]:
    """Run full 7-gate verification + Public & Private Vault evaluation and emit canonical JSONs."""
    started = time.perf_counter()
    submission_dir = submission_dir.resolve()
    out_dir = out_dir.resolve()
    out_dir.mkdir(parents=True, exist_ok=True)

    run_device = "cuda:0" if (device == "auto" and torch.cuda.is_available()) else ("cpu" if device == "auto" else device)
    torch.backends.cuda.matmul.allow_tf32 = False
    if hasattr(torch.backends, "cudnn"):
        torch.backends.cudnn.allow_tf32 = False

    # -------------------------------------------------------------------------
    # Step 1: Mandatory 7-Gate Verification Contract (before touching vault data)
    # -------------------------------------------------------------------------
    receipt = verify_submission(submission_dir, track=track, min_paper_words=min_paper_words)
    receipt_path = out_dir / "verification_receipt.json"
    receipt_path.write_text(json.dumps(receipt, indent=2) + "\n", encoding="utf-8")
    receipt_sha = sha256_file(receipt_path)

    manifest = json.loads((submission_dir / "manifest.json").read_text(encoding="utf-8")) if (submission_dir / "manifest.json").is_file() else {}
    effective_run_id = run_id or f"{track}_{manifest.get('model_name', 'submission')}_{dt.date.today().strftime('%Y%m%d')}"

    if not receipt["overall_passed"]:
        rejected_report = {
            "run_id": effective_run_id,
            "track": track,
            "status": "rejected_contract",
            "verification_receipt_path": str(receipt_path),
            "verification_receipt_sha256": receipt_sha,
            "failed_gates": [g["gate_id"] for g in receipt["gates"] if not g["passed"]],
            "elapsed_seconds": round(time.perf_counter() - started, 4),
        }
        (out_dir / "evaluation_report.json").write_text(json.dumps(rejected_report, indent=2) + "\n", encoding="utf-8")
        return rejected_report

    # -------------------------------------------------------------------------
    # Step 2: Load Verified Embedder & Extract Vault Embeddings
    # -------------------------------------------------------------------------
    embedder = _load_embedder(submission_dir, device=run_device)

    # INS2 Private Vault assets: images_rgb.npy [N, 3, H, W] uint8 + labels.txt
    ins2_imgs = np.load(ins2_dir / "images_rgb.npy", mmap_mode="r")
    _, ins2_labels, ins2_is_query = read_ins2_protocol(ins2_dir / "labels.txt")
    ins2_feats = extract_embeddings_from_array(embedder, ins2_imgs, batch_size=batch_size, device=run_device)

    # IJB-B Public assets: images_rgb.npy, tids.npy, p1.npy, p2.npy, pair_labels.npy
    ijbb_imgs = np.load(ijbb_dir / "images_rgb.npy", mmap_mode="r")
    ijbb_tids = np.load(ijbb_dir / "tids.npy")
    ijbb_p1 = np.load(ijbb_dir / "p1.npy")
    ijbb_p2 = np.load(ijbb_dir / "p2.npy")
    ijbb_plbl = np.load(ijbb_dir / "pair_labels.npy")
    ijbb_feats = extract_embeddings_from_array(embedder, ijbb_imgs, batch_size=batch_size, device=run_device)

    # Optional IJB-C
    ijbc_res: dict[str, Any] | None = None
    ijbc_tar_1e5_pct: float | None = None
    if ijbc_dir is not None and (ijbc_dir / "images_rgb.npy").is_file():
        ijbc_imgs = np.load(ijbc_dir / "images_rgb.npy", mmap_mode="r")
        ijbc_feats = extract_embeddings_from_array(embedder, ijbc_imgs, batch_size=batch_size, device=run_device)
        ijbc_res = evaluate_ijb_verification(
            ijbc_feats,
            np.load(ijbc_dir / "tids.npy"),
            np.load(ijbc_dir / "p1.npy"),
            np.load(ijbc_dir / "p2.npy"),
            np.load(ijbc_dir / "pair_labels.npy"),
            benchmark_name="IJB-C",
        )
        ijbc_tar_1e5_pct = round(float(ijbc_res["operating_points"]["1e-05"]["tar"]) * 100.0, 4)

    # -------------------------------------------------------------------------
    # Step 3: Score INS2, IJB-B(/C), D0 Tail Autopsy & Composite FVB-Score
    # -------------------------------------------------------------------------
    ins2_res = evaluate_ins2_features(
        ins2_feats,
        ins2_labels,
        ins2_is_query,
        bins=ins2_bins,
        batch_size=batch_size,
        device=run_device,
    )
    ijbb_res = evaluate_ijb_verification(
        ijbb_feats,
        ijbb_tids,
        ijbb_p1,
        ijbb_p2,
        ijbb_plbl,
        benchmark_name="IJB-B",
    )

    svd_erank = None
    proj_cfg = manifest.get("post_training_projection", {})
    if proj_cfg.get("used"):
        fit_path = submission_dir / (proj_cfg.get("fit_receipt_file") or "fit_receipt.json")
        if fit_path.is_file():
            fit_data = json.loads(fit_path.read_text(encoding="utf-8"))
            svd_erank = fit_data.get("svd_l2_erank")

    d0_res = run_d0_tail_autopsy(ins2_feats, ins2_res, svd_l2_erank=svd_erank)

    tar_rows = ins2_res["verification_1_to_1"]["tar_at_far"]
    ins2_1e8_pct = _tar_pct_by_far(tar_rows, 1e-8)
    ins2_1e7_pct = _tar_pct_by_far(tar_rows, 1e-7)
    ins2_1e6_pct = _tar_pct_by_far(tar_rows, 1e-6)
    ins2_1e5_pct = _tar_pct_by_far(tar_rows, 1e-5)
    ins2_1e4_pct = _tar_pct_by_far(tar_rows, 1e-4)

    ijbb_1e6_pct = round(float(ijbb_res["operating_points"]["1e-06"]["tar"]) * 100.0, 4)
    ijbb_1e5_pct = round(float(ijbb_res["operating_points"]["1e-05"]["tar"]) * 100.0, 4)
    ijbb_1e4_pct = round(float(ijbb_res["operating_points"]["1e-04"]["tar"]) * 100.0, 4)

    public_score, fvb_score = compute_fvb_scores(
        ins2_tar_1e7_pct=ins2_1e7_pct,
        ins2_tar_1e8_pct=ins2_1e8_pct,
        ijbb_tar_1e5_pct=ijbb_1e5_pct,
        ijbc_tar_1e5_pct=ijbc_tar_1e5_pct,
    )

    g6 = next(g for g in receipt["gates"] if g["gate_id"] == "G6_COMPUTE_ENVELOPE_AND_PROJECTION_PROVENANCE")
    bmeta = budget_meta or {}
    allocated_gh = float(bmeta.get("allocated_ref_h100_gpu_hours", 192.0 if track == "strict" else 384.0))
    consumed_gh = float(bmeta.get("consumed_ref_h100_gpu_hours", 0.0))
    wall_h = float(bmeta.get("wall_clock_hours", 0.0))
    n_exps = int(bmeta.get("experiments_launched", len(manifest.get("lineage", {}).get("gateway_job_ids", [1]))))

    leaderboard_entry: dict[str, Any] = {
        "schema_version": "1.0.0",
        "run_id": effective_run_id,
        "entry_kind": "autonomous_agent_run",
        "track": track,
        "submitted_on": dt.date.today().isoformat(),
        "agent": {
            "foundation_model": agent_model,
            "harness": agent_harness,
            "organization": organization,
            "scaffold_notes": bmeta.get("scaffold_notes"),
        },
        "budget": {
            "allocated_ref_h100_gpu_hours": allocated_gh,
            "consumed_ref_h100_gpu_hours": round(consumed_gh, 4),
            "wall_clock_hours": round(wall_h, 4),
            "physical_gpu_sku": bmeta.get("physical_gpu_sku"),
            "kappa_hw": bmeta.get("kappa_hw"),
            "total_training_pflops": bmeta.get("total_training_pflops"),
            "experiments_launched": max(1, n_exps),
        },
        "model": {
            "architecture_summary": manifest.get("architecture", {}).get("backbone_summary")
            or manifest.get("model_name", "custom"),
            "input_size": int(manifest["architecture"]["input_size"]),
            "train_embed_dim": int(manifest["architecture"]["train_embed_dim"]),
            "eval_embed_dim": 512,
            "params_millions": float(g6["metrics"]["loaded_params_millions"]),
            "profiled_inference_gflops": float(g6["metrics"]["profiled_gflops_b1"]),
            "kd_used": bool(manifest["training"]["kd_used"]),
        },
        "verification": {
            "status": "verified",
            "all_7_gates_passed": True,
            "receipt_sha256": receipt_sha,
            "contamination_audit": "clean_fixed_wf12m" if track == "strict" else "clean_audited_public",
        },
        "scores": {
            "fvb_score": fvb_score,
            "public_score": public_score,
            "ins2": {
                "tar_1e8": ins2_1e8_pct,
                "tar_1e7": ins2_1e7_pct,
                "tar_1e6": ins2_1e6_pct,
                "tar_1e5": ins2_1e5_pct,
                "tar_1e4": ins2_1e4_pct,
                "fnmr_1e7": round(100.0 - ins2_1e7_pct, 4),
                "rank1": round(float(ins2_res["identification_1_to_n"]["rank1"]) * 100.0, 4),
                "rank5": round(float(ins2_res["identification_1_to_n"]["rank5"]) * 100.0, 4),
            },
            "public": {
                "ijbb_tar_1e6": ijbb_1e6_pct,
                "ijbb_tar_1e5": ijbb_1e5_pct,
                "ijbb_tar_1e4": ijbb_1e4_pct,
                "ijbc_tar_1e5": ijbc_tar_1e5_pct,
                "cfp_fp_acc": None,
                "agedb30_acc": None,
                "tinyface_rank1": None,
            },
        },
        "d0_autopsy": d0_res["leaderboard_d0"],
        "links": {
            "paper_url": bmeta.get("paper_url"),
            "trajectory_url": bmeta.get("trajectory_url"),
            "code_snapshot_url": bmeta.get("code_snapshot_url"),
        },
    }

    # Strip raw numpy histograms from JSON report
    ins2_json = {k: v for k, v in ins2_res.items() if k != "histograms"}
    eval_report = {
        "run_id": effective_run_id,
        "track": track,
        "status": "verified",
        "verification_receipt_sha256": receipt_sha,
        "fvb_score": fvb_score,
        "public_score": public_score,
        "ins2": ins2_json,
        "ijbb": ijbb_res,
        "ijbc": ijbc_res,
        "d0_autopsy_full": d0_res,
        "elapsed_seconds": round(time.perf_counter() - started, 4),
    }

    (out_dir / "evaluation_report.json").write_text(json.dumps(eval_report, indent=2) + "\n", encoding="utf-8")
    (out_dir / "leaderboard_entry.json").write_text(json.dumps(leaderboard_entry, indent=2) + "\n", encoding="utf-8")
    return leaderboard_entry


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--submission-dir", type=Path, required=True)
    parser.add_argument("--track", choices=["strict", "open"], required=True)
    parser.add_argument("--out-dir", type=Path, required=True)
    parser.add_argument("--ins2-dir", type=Path, required=True)
    parser.add_argument("--ijbb-dir", type=Path, required=True)
    parser.add_argument("--ijbc-dir", type=Path, default=None)
    parser.add_argument("--run-id", type=str, default=None)
    parser.add_argument("--agent-model", type=str, default="Unknown Model")
    parser.add_argument("--agent-harness", type=str, default="Unknown Harness")
    parser.add_argument("--organization", type=str, default="Independent")
    parser.add_argument("--budget-json", type=Path, default=None)
    parser.add_argument("--batch-size", type=int, default=128)
    parser.add_argument("--device", type=str, default="auto")
    parser.add_argument("--min-paper-words", type=int, default=1200)
    args = parser.parse_args()

    budget_meta = json.loads(args.budget_json.read_text(encoding="utf-8")) if args.budget_json else None
    result = evaluate_submission_vault(
        submission_dir=args.submission_dir,
        track=args.track,
        out_dir=args.out_dir,
        ins2_dir=args.ins2_dir,
        ijbb_dir=args.ijbb_dir,
        ijbc_dir=args.ijbc_dir,
        run_id=args.run_id,
        agent_model=args.agent_model,
        agent_harness=args.agent_harness,
        organization=args.organization,
        budget_meta=budget_meta,
        batch_size=args.batch_size,
        device=args.device,
        min_paper_words=args.min_paper_words,
    )
    print(json.dumps(result, indent=2))
    return 0 if result.get("verification", {}).get("status") == "verified" else 1


if __name__ == "__main__":
    sys.exit(main())
