"""Canonical Public Suite scorers: IJB-B / IJB-C 1:1 template verification,
10-fold pairwise verification (CFP-FP, AgeDB-30), and TinyFace 1:N retrieval.
"""

from __future__ import annotations

import time
from typing import Any

import numpy as np

DEFAULT_IJB_FARS = [1e-6, 1e-5, 1e-4, 1e-3, 1e-2, 1e-1]


def _l2_normalize_rows(x: np.ndarray, eps: float = 1e-12) -> np.ndarray:
    arr = np.asarray(x, dtype=np.float32)
    norms = np.linalg.norm(arr, axis=1, keepdims=True)
    return arr / np.maximum(norms, eps)


def build_template_embeddings(
    image_features: np.ndarray,
    template_ids: np.ndarray,
) -> tuple[dict[int, int], np.ndarray]:
    """Canonical IJB template pooling: L2-normalize image embeddings -> mean per template -> L2-normalize."""
    feats = _l2_normalize_rows(image_features)
    tids = np.asarray(template_ids, dtype=np.int64)
    if feats.ndim != 2 or feats.shape[0] != tids.shape[0]:
        raise ValueError(f"Mismatch: image_features={feats.shape} vs template_ids={tids.shape}")
    if not np.isfinite(feats).all():
        raise ValueError("image_features contain NaN or Inf values")

    unique_tids, inverse = np.unique(tids, return_inverse=True)
    num_templates = int(unique_tids.size)
    dim = int(feats.shape[1])

    accum = np.zeros((num_templates, dim), dtype=np.float64)
    counts = np.bincount(inverse, minlength=num_templates).astype(np.float64)
    np.add.at(accum, inverse, feats.astype(np.float64))
    template_feats = accum / np.maximum(counts[:, None], 1.0)
    template_feats = _l2_normalize_rows(template_feats.astype(np.float32))
    tid_to_row = {int(tid): idx for idx, tid in enumerate(unique_tids.tolist())}
    return tid_to_row, template_feats


def evaluate_ijb_verification(
    image_features: np.ndarray,
    template_ids: np.ndarray,
    pair_p1: np.ndarray,
    pair_p2: np.ndarray,
    pair_labels: np.ndarray,
    *,
    benchmark_name: str = "IJB-B",
    far_targets: list[float] | None = None,
    chunk_size: int = 1_000_000,
) -> dict[str, Any]:
    """Evaluate canonical IJB-B or IJB-C 1:1 template verification using exact conservative FAR thresholds."""
    if far_targets is None:
        far_targets = list(DEFAULT_IJB_FARS)

    started = time.perf_counter()
    tid_to_row, template_feats = build_template_embeddings(image_features, template_ids)

    p1 = np.asarray(pair_p1, dtype=np.int64)
    p2 = np.asarray(pair_p2, dtype=np.int64)
    lbl = np.asarray(pair_labels, dtype=np.int64)
    if not (p1.shape == p2.shape == lbl.shape) or p1.ndim != 1:
        raise ValueError("pair_p1, pair_p2, pair_labels must be 1-D arrays of identical length")

    # Map template IDs to contiguous row indices
    unique_tids = np.fromiter(tid_to_row.keys(), dtype=np.int64)
    idx1 = np.searchsorted(unique_tids, p1)
    idx2 = np.searchsorted(unique_tids, p2)
    if not (np.all(unique_tids[np.clip(idx1, 0, len(unique_tids) - 1)] == p1) and np.all(unique_tids[np.clip(idx2, 0, len(unique_tids) - 1)] == p2)):
        raise ValueError("Pairs reference template IDs missing from template_ids")

    n_pairs = int(lbl.size)
    scores = np.empty(n_pairs, dtype=np.float32)
    for start in range(0, n_pairs, chunk_size):
        end = min(start + chunk_size, n_pairs)
        scores[start:end] = np.sum(template_feats[idx1[start:end]] * template_feats[idx2[start:end]], axis=1)

    pos_mask = lbl == 1
    pos_scores = np.sort(scores[pos_mask])
    neg_scores = np.sort(scores[~pos_mask])
    n_pos = int(pos_scores.size)
    n_neg = int(neg_scores.size)
    if n_pos == 0 or n_neg == 0:
        raise ValueError("IJB pair protocol must contain both positive and negative pairs")

    operating_points: dict[str, dict[str, float | int]] = {}
    for target in far_targets:
        allowed_fa = int(np.floor(target * n_neg))
        if allowed_fa >= n_neg:
            thr = float(-1.0)
            fa = n_neg
            ta = n_pos
        elif allowed_fa == 0:
            thr = float(np.nextafter(neg_scores[-1], np.float32(2.0)))
            fa = 0
            ta = int(n_pos - np.searchsorted(pos_scores, thr, side="left"))
        else:
            # Smallest threshold strictly above the (n_neg - allowed_fa - 1)-th impostor score
            # guarantees count(neg >= thr) <= allowed_fa strictly even with ties.
            cutoff_val = neg_scores[n_neg - allowed_fa - 1]
            # Move right past any ties equal to cutoff_val so false_accepts <= allowed_fa
            first_above = int(np.searchsorted(neg_scores, cutoff_val, side="right"))
            if first_above >= n_neg:
                thr = float(np.nextafter(cutoff_val, np.float32(2.0)))
                fa = 0
            else:
                thr = float(neg_scores[first_above])
                fa = int(n_neg - first_above)
            ta = int(n_pos - np.searchsorted(pos_scores, thr, side="left"))
        key = f"{target:.0e}"
        operating_points[key] = {
            "target_far": float(target),
            "threshold": float(thr),
            "achieved_far": float(fa / n_neg),
            "tar": float(ta / n_pos),
            "false_accepts": int(fa),
            "true_accepts": int(ta),
        }

    return {
        "benchmark": benchmark_name,
        "protocol": {
            "images": int(image_features.shape[0]),
            "templates": int(len(unique_tids)),
            "positive_pairs": n_pos,
            "negative_pairs": n_neg,
            "aggregation": "L2-normalized image-mean template embedding",
        },
        "operating_points": operating_points,
        "runtime": {"elapsed_seconds": round(time.perf_counter() - started, 4)},
    }


def evaluate_pairwise_10fold_accuracy(
    features: np.ndarray,
    pair_i1: np.ndarray,
    pair_i2: np.ndarray,
    pair_labels: np.ndarray,
    *,
    num_folds: int = 10,
) -> dict[str, float]:
    """Standard LFW / CFP-FP / AgeDB-30 10-fold cross-validated verification accuracy."""
    feats = _l2_normalize_rows(features)
    i1 = np.asarray(pair_i1, dtype=np.int64)
    i2 = np.asarray(pair_i2, dtype=np.int64)
    lbl = np.asarray(pair_labels, dtype=bool)
    scores = np.sum(feats[i1] * feats[i2], axis=1)

    n = int(lbl.size)
    fold_indices = np.array_split(np.arange(n), num_folds)
    thresholds = np.linspace(-1.0, 1.0, 4001, dtype=np.float32)
    accs: list[float] = []
    for k in range(num_folds):
        test_idx = fold_indices[k]
        train_mask = np.ones(n, dtype=bool)
        train_mask[test_idx] = False
        tr_scores = scores[train_mask]
        tr_lbl = lbl[train_mask]
        # Vectorized threshold sweep on train folds
        preds = tr_scores[None, :] >= thresholds[:, None]
        tr_acc = (preds == tr_lbl[None, :]).mean(axis=1)
        best_thr = float(thresholds[int(np.argmax(tr_acc))])
        te_acc = float(((scores[test_idx] >= best_thr) == lbl[test_idx]).mean())
        accs.append(te_acc)
    return {
        "accuracy": float(np.mean(accs)),
        "std": float(np.std(accs)),
        "num_pairs": float(n),
    }


def evaluate_tinyface_identification(
    probe_features: np.ndarray,
    probe_labels: np.ndarray,
    gallery_features: np.ndarray,
    gallery_labels: np.ndarray,
) -> dict[str, float | int]:
    """Closed-set 1:N Rank-1 / Rank-5 identification for TinyFace."""
    p_feats = _l2_normalize_rows(probe_features)
    g_feats = _l2_normalize_rows(gallery_features)
    p_lbl = np.asarray(probe_labels, dtype=np.int64)
    g_lbl = np.asarray(gallery_labels, dtype=np.int64)
    scores = p_feats @ g_feats.T
    k = min(5, g_feats.shape[0])
    top_idx = np.argpartition(-scores, kth=k - 1, axis=1)[:, :k]
    # Sort top-k per row descending
    row_arange = np.arange(p_feats.shape[0])[:, None]
    top_scores = scores[row_arange, top_idx]
    order = np.argsort(-top_scores, axis=1)
    sorted_top_idx = top_idx[row_arange, order]
    top_lbls = g_lbl[sorted_top_idx]
    rank1 = float((top_lbls[:, 0] == p_lbl).mean())
    rank5 = float((top_lbls == p_lbl[:, None]).any(axis=1).mean())
    return {
        "rank1": rank1,
        "rank5": rank5,
        "probes": int(p_lbl.size),
        "gallery": int(g_lbl.size),
    }
