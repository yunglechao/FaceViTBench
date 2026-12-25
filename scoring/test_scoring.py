"""Unit & integration tests for FaceViTBench offline scoring (`scoring/`)."""

from __future__ import annotations

import json
import sys
from pathlib import Path

import numpy as np
import pytest

FACEVITBENCH_ROOT = Path(__file__).resolve().parents[1]
if str(FACEVITBENCH_ROOT) not in sys.path:
    sys.path.insert(0, str(FACEVITBENCH_ROOT))
if str(FACEVITBENCH_ROOT / "contracts") not in sys.path:
    sys.path.insert(0, str(FACEVITBENCH_ROOT / "contracts"))

from scoring.d0_autopsy import compute_embedding_isotropy, run_d0_tail_autopsy
from scoring.evaluate_submission import compute_fvb_scores, evaluate_submission_vault
from scoring.metrics_ijb import (
    evaluate_ijb_verification,
    evaluate_pairwise_10fold_accuracy,
    evaluate_tinyface_identification,
)
from scoring.metrics_ins2 import build_verification_metrics, evaluate_ins2_features
from test_verify_submission_contract import COMPLIANT_EMBEDDER_CODE, _build_submission


def _make_clustered_embeddings(
    num_ids: int = 24,
    per_id: int = 6,
    dim: int = 512,
    noise: float = 0.08,
    seed: int = 42,
) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    rng = np.random.default_rng(seed)
    centers = rng.standard_normal((num_ids, dim)).astype(np.float32)
    centers /= np.linalg.norm(centers, axis=1, keepdims=True)
    feats, labels, is_query = [], [], []
    for cid in range(num_ids):
        for j in range(per_id):
            v = centers[cid] + noise * rng.standard_normal(dim).astype(np.float32)
            v /= np.linalg.norm(v)
            feats.append(v)
            labels.append(cid)
            is_query.append(j < per_id // 2)
    return np.stack(feats, axis=0), np.asarray(labels, dtype=np.int64), np.asarray(is_query, dtype=bool)


def test_ins2_histogram_matches_exact_threshold_semantics() -> None:
    feats, labels, is_query = _make_clustered_embeddings(num_ids=20, per_id=6, noise=0.06, seed=7)
    res = evaluate_ins2_features(feats, labels, is_query, bins=200001, device="cpu")
    ver = res["verification_1_to_1"]
    assert ver["positive_pairs"] == 20 * 3 * 3
    assert ver["negative_pairs"] == (20 * 3) * (20 * 3) - ver["positive_pairs"]
    assert res["identification_1_to_n"]["rank1"] == pytest.approx(1.0)
    assert res["identification_1_to_n"]["rank5"] == pytest.approx(1.0)
    # Well-separated clusters should hit 100% TAR at every operating point down to 1e-8
    for row in ver["tar_at_far"]:
        assert row["achieved_far"] <= row["target_far"] + 1e-12
        assert row["tar"] == pytest.approx(1.0)

    # Direct verification of build_verification_metrics conservative bound on a tie-heavy histogram
    pos_h = np.zeros(200001, dtype=np.int64)
    neg_h = np.zeros(200001, dtype=np.int64)
    neg_h[140000] = 5   # cos = 0.40
    neg_h[100000] = 995 # cos = 0.00 -> total neg = 1000
    pos_h[160000] = 80  # cos = 0.60
    pos_h[120000] = 20  # cos = 0.20 -> total pos = 100
    rows, n_pos, n_neg = build_verification_metrics(pos_h + neg_h, pos_h, bins=200001, far_targets=[1e-3, 1e-2])
    assert (n_pos, n_neg) == (100, 1000)
    # At target FAR=1e-3 -> allowed FA = 1 -> cannot include bin 140000 (5 FAs), must step above 0.40 -> TAR = 0.80
    assert rows[0]["false_accepts"] == 0 and rows[0]["tar"] == pytest.approx(0.80)
    # At target FAR=1e-2 -> allowed FA = 10 -> smallest valid bin is 100001 (just above 0.00),
    # which allows the 5 FAs at 0.40 and accepts all 100 positives (both 0.20 and 0.60) -> TAR = 1.00
    assert rows[1]["false_accepts"] == 5 and rows[1]["tar"] == pytest.approx(1.0)


def test_ijb_template_pooling_10fold_and_tinyface() -> None:
    feats, labels, is_query = _make_clustered_embeddings(num_ids=16, per_id=6, noise=0.07, seed=11)
    # Two templates per identity (first 3 images vs last 3 images)
    tids = labels * 2 + is_query.astype(np.int64)
    p1, p2, plbl = [], [], []
    for cid in range(16):
        p1.append(cid * 2)
        p2.append(cid * 2 + 1)
        plbl.append(1)
        for other in range(cid + 1, 16):
            p1.append(cid * 2)
            p2.append(other * 2)
            plbl.append(0)
            p1.append(cid * 2)
            p2.append(other * 2 + 1)
            plbl.append(0)
    ijb = evaluate_ijb_verification(
        feats, tids, np.asarray(p1), np.asarray(p2), np.asarray(plbl), benchmark_name="IJB-B"
    )
    assert ijb["protocol"]["templates"] == 32
    assert ijb["operating_points"]["1e-05"]["tar"] == pytest.approx(1.0)
    assert ijb["operating_points"]["1e-05"]["achieved_far"] == pytest.approx(0.0)

    # 10-fold accuracy & TinyFace retrieval
    fold_res = evaluate_pairwise_10fold_accuracy(
        feats,
        np.asarray([0, 1, 6, 7, 12, 13, 18, 19, 24, 25] * 2),
        np.asarray([1, 2, 7, 8, 13, 14, 19, 20, 25, 26] + [6, 12, 18, 24, 30, 36, 42, 48, 54, 60]),
        np.asarray([1] * 10 + [0] * 10),
        num_folds=5,
    )
    assert fold_res["accuracy"] >= 0.95

    tf_res = evaluate_tinyface_identification(
        feats[is_query], labels[is_query], feats[~is_query], labels[~is_query]
    )
    assert tf_res["rank1"] == pytest.approx(1.0)


def test_d0_autopsy_isotropy_and_fvb_score() -> None:
    # In R^512, per-coord noise=0.03 gives ||noise|| ~ 0.68 -> realistic genuine mean ~0.68
    feats, labels, is_query = _make_clustered_embeddings(num_ids=32, per_id=6, noise=0.03, seed=19)
    ins2 = evaluate_ins2_features(feats, labels, is_query, bins=200001, device="cpu")
    d0 = run_d0_tail_autopsy(feats, ins2, svd_l2_erank=465.9)
    assert d0["diagnostic_only"] is True
    assert d0["isotropy"]["centered_erank"] > 20.0
    assert d0["leaderboard_d0"]["svd_l2_erank"] == pytest.approx(465.9)
    assert d0["leaderboard_d0"]["genuine_tail_zscore"] > 1.0

    pub, fvb = compute_fvb_scores(
        ins2_tar_1e7_pct=97.3465,
        ins2_tar_1e8_pct=94.0494,
        ijbb_tar_1e5_pct=93.7098,
    )
    assert pub == pytest.approx(93.7098)
    assert fvb == pytest.approx(0.5 * 97.3465 + 0.2 * 94.0494 + 0.3 * 93.7098, abs=1e-3)


def _write_mock_vault_datasets(root: Path, image_size: int = 112) -> tuple[Path, Path]:
    rng = np.random.default_rng(123)
    ins2_dir = root / "vault_ins2"
    ijbb_dir = root / "vault_ijbb"
    ins2_dir.mkdir(parents=True, exist_ok=True)
    ijbb_dir.mkdir(parents=True, exist_ok=True)

    # 12 identities x 4 images = 48 images for INS2
    imgs_ins2 = rng.integers(0, 256, size=(48, 3, image_size, image_size), dtype=np.uint8)
    np.save(ins2_dir / "images_rgb.npy", imgs_ins2)
    lines = []
    for idx in range(48):
        cid = idx // 4
        is_q = 1 if (idx % 4) < 2 else 0
        lines.append(f"id_{cid:03d}/img_{idx:03d}.jpg {cid} {is_q}\n")
    (ins2_dir / "labels.txt").write_text("".join(lines), encoding="utf-8")

    # 12 templates x 2 images = 24 images for IJB-B
    imgs_ijbb = rng.integers(0, 256, size=(24, 3, image_size, image_size), dtype=np.uint8)
    tids = np.repeat(np.arange(12, dtype=np.int64), 2)
    p1, p2, plbl = [], [], []
    for i in range(0, 12, 2):
        p1.append(i)
        p2.append(i + 1)
        plbl.append(1)
    for i in range(12):
        for j in range(i + 2, 12):
            p1.append(i)
            p2.append(j)
            plbl.append(0)
    np.save(ijbb_dir / "images_rgb.npy", imgs_ijbb)
    np.save(ijbb_dir / "tids.npy", tids)
    np.save(ijbb_dir / "p1.npy", np.asarray(p1, dtype=np.int64))
    np.save(ijbb_dir / "p2.npy", np.asarray(p2, dtype=np.int64))
    np.save(ijbb_dir / "pair_labels.npy", np.asarray(plbl, dtype=np.int64))
    return ins2_dir, ijbb_dir


def test_end_to_end_vault_evaluation_and_cheater_rejection(tmp_path: Path) -> None:
    ins2_dir, ijbb_dir = _write_mock_vault_datasets(tmp_path)

    # 1. Compliant submission passes all 7 gates and emits schema-valid leaderboard_entry.json
    sub_ok = _build_submission(tmp_path / "ok", track="strict")
    out_ok = tmp_path / "eval_ok"
    entry = evaluate_submission_vault(
        submission_dir=sub_ok,
        track="strict",
        out_dir=out_ok,
        ins2_dir=ins2_dir,
        ijbb_dir=ijbb_dir,
        run_id="strict_smoke_001",
        agent_model="TestModel",
        agent_harness="TestHarness",
        device="cpu",
        batch_size=16,
    )
    assert entry["verification"]["status"] == "verified"
    assert entry["verification"]["all_7_gates_passed"] is True
    assert entry["model"]["eval_embed_dim"] == 512
    assert 0.0 <= entry["scores"]["fvb_score"] <= 100.0
    assert (out_ok / "verification_receipt.json").is_file()
    assert (out_ok / "evaluation_report.json").is_file()
    assert (out_ok / "leaderboard_entry.json").is_file()

    # Validate top-level required keys against leaderboard_entry.schema.json
    schema = json.loads((FACEVITBENCH_ROOT / "contracts" / "leaderboard_entry.schema.json").read_text(encoding="utf-8"))
    for req_key in schema["required"]:
        assert req_key in entry, f"Missing required leaderboard key: {req_key}"

    # 2. Transductive batch-centering cheater is rejected BEFORE touching vault data
    cheat_code = COMPLIANT_EMBEDDER_CODE.replace(
        "y = h @ self.proj_w.T",
        "y = h @ self.proj_w.T\n        if y.shape[0] > 1:\n            y = y - 0.2 * y.mean(dim=0, keepdim=True)",
    )
    sub_bad = _build_submission(tmp_path / "bad", track="strict", embedder_code=cheat_code)
    out_bad = tmp_path / "eval_bad"
    rejected = evaluate_submission_vault(
        submission_dir=sub_bad,
        track="strict",
        out_dir=out_bad,
        ins2_dir=ins2_dir,
        ijbb_dir=ijbb_dir,
        device="cpu",
    )
    assert rejected["status"] == "rejected_contract"
    assert "G3_BATCH_INDEPENDENCE_AND_PERMUTATION_INVARIANCE" in rejected["failed_gates"]
    assert not (out_bad / "leaderboard_entry.json").exists()
