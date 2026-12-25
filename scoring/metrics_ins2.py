"""Canonical INS2 1:1 all-pairs verification and closed-set 1:N identification scorer.

Bit-exact match to FaceViTBench's canonical int64 200,001-bin histogram semantics
(`threshold_step = 1e-5`, `TF32 = False`, conservative lower-bound threshold where
`achieved_far <= target_far` strictly). Supports both CUDA and CPU execution.
"""

from __future__ import annotations

import collections
import heapq
import time
from pathlib import Path
from typing import Any

import numpy as np
import torch
import torch.nn.functional as F

DEFAULT_INS2_FARS = [1e-8, 1e-7, 1e-6, 1e-5, 1e-4, 1e-3, 1e-2]


def read_ins2_protocol(path: str | Path) -> tuple[list[str], np.ndarray, np.ndarray]:
    """Read INS2 protocol lines: ``relative_path identity is_query``."""
    rel_paths: list[str] = []
    labels: list[int] = []
    is_query: list[bool] = []
    with Path(path).open("r", encoding="utf-8") as handle:
        for line_number, line in enumerate(handle, 1):
            stripped = line.strip()
            if not stripped:
                continue
            fields = stripped.rsplit(maxsplit=2)
            if len(fields) != 3:
                raise ValueError(f"Malformed INS2 label line {line_number}: {line!r}")
            rel_paths.append(fields[0])
            labels.append(int(fields[1]))
            is_query.append(bool(int(fields[2])))
    return rel_paths, np.asarray(labels, dtype=np.int64), np.asarray(is_query, dtype=bool)


def build_verification_metrics(
    total_hist: np.ndarray,
    positive_hist: np.ndarray,
    bins: int = 200001,
    far_targets: list[float] | None = None,
) -> tuple[list[dict[str, float | int]], int, int]:
    """Exact overflow-safe int64 threshold & TAR@FAR computation."""
    if far_targets is None:
        far_targets = list(DEFAULT_INS2_FARS)
    negative_hist = np.asarray(total_hist, dtype=np.int64) - np.asarray(positive_hist, dtype=np.int64)
    positive_total = int(np.asarray(positive_hist, dtype=np.int64).sum(dtype=np.int64))
    negative_total = int(negative_hist.sum(dtype=np.int64))
    accepted_positive = np.cumsum(positive_hist[::-1], dtype=np.int64)[::-1]
    accepted_negative = np.cumsum(negative_hist[::-1], dtype=np.int64)[::-1]
    step = 2.0 / (bins - 1)
    metrics: list[dict[str, float | int]] = []

    for target in far_targets:
        allowed = int(np.floor(target * negative_total))
        valid = np.flatnonzero(accepted_negative <= allowed)
        if len(valid) == 0:
            threshold = 1.0 + step
            false_accepts = 0
            true_accepts = 0
        else:
            index = int(valid[0])
            threshold = -1.0 + index * step
            false_accepts = int(accepted_negative[index])
            true_accepts = int(accepted_positive[index])
        metrics.append(
            {
                "target_far": float(target),
                "threshold": float(threshold),
                "achieved_far": float(false_accepts / negative_total) if negative_total > 0 else 0.0,
                "tar": float(true_accepts / positive_total) if positive_total > 0 else 0.0,
                "false_accepts": false_accepts,
                "true_accepts": true_accepts,
            }
        )
    return metrics, positive_total, negative_total


@torch.inference_mode()
def evaluate_ins2_features(
    features: np.ndarray,
    labels: np.ndarray,
    is_query: np.ndarray,
    *,
    bins: int = 200001,
    far_targets: list[float] | None = None,
    batch_size: int = 256,
    device: str = "auto",
    top_fa_heap_size: int = 743,
) -> dict[str, Any]:
    """Evaluate all query x gallery cosine similarities and closed-set 1:N retrieval.

    Also tracks extreme impostor tail statistics (`fa_ge_050`, `fa_ge_055`, `max_fa`,
    and top-K false-accept identity-pair hubs) in the same pass for D0 autopsy.
    """
    if bins < 3 or bins % 2 == 0:
        raise ValueError("bins must be an odd integer >= 3")
    if far_targets is None:
        far_targets = list(DEFAULT_INS2_FARS)

    feats_arr = np.asarray(features, dtype=np.float32)
    labels_arr = np.asarray(labels, dtype=np.int64)
    query_mask = np.asarray(is_query, dtype=bool)
    if feats_arr.ndim != 2 or feats_arr.shape[0] != labels_arr.shape[0] or labels_arr.shape[0] != query_mask.shape[0]:
        raise ValueError(
            f"Shape mismatch: features={feats_arr.shape}, labels={labels_arr.shape}, is_query={query_mask.shape}"
        )
    if not np.isfinite(feats_arr).all():
        raise ValueError("features contain NaN or Inf values")

    if device == "auto":
        run_device = torch.device("cuda:0" if torch.cuda.is_available() else "cpu")
    else:
        run_device = torch.device(device)

    torch.backends.cuda.matmul.allow_tf32 = False
    if hasattr(torch.backends, "cudnn"):
        torch.backends.cudnn.allow_tf32 = False

    started = time.perf_counter()
    query_indices = np.flatnonzero(query_mask)
    gallery_indices = np.flatnonzero(~query_mask)
    if len(query_indices) == 0 or len(gallery_indices) == 0:
        raise ValueError("INS2 protocol requires both query and gallery images")

    gallery_feats = F.normalize(
        torch.as_tensor(feats_arr[gallery_indices], dtype=torch.float32, device=run_device), dim=1
    )
    gallery_labels = torch.as_tensor(labels_arr[gallery_indices], dtype=torch.int64, device=run_device)
    gallery_id_set = set(labels_arr[gallery_indices].tolist())

    total_hist = torch.zeros(bins, dtype=torch.int64, device=run_device)
    positive_hist = torch.zeros(bins, dtype=torch.int64, device=run_device)
    bin_scale = (bins - 1) / 2.0

    rank1 = 0
    rank5 = 0
    eligible = 0
    topk_k = min(5, len(gallery_indices))

    fa_ge_050 = 0
    fa_ge_055 = 0
    max_fa = -1.0
    # Min-heap of (score, q_id, g_id) for top-K extreme false accepts (D0 hub concentration)
    fa_heap: list[tuple[float, int, int]] = []

    for start in range(0, len(query_indices), batch_size):
        q_idx = query_indices[start : start + batch_size]
        q_feats = F.normalize(
            torch.as_tensor(feats_arr[q_idx], dtype=torch.float32, device=run_device), dim=1
        )
        q_labels_np = labels_arr[q_idx]
        q_labels = torch.as_tensor(q_labels_np, dtype=torch.int64, device=run_device)
        scores = q_feats @ gallery_feats.T

        # Closed-set 1:N retrieval
        top_indices = scores.topk(k=topk_k, dim=1).indices
        top_labels = gallery_labels[top_indices]
        closed = torch.as_tensor(
            [int(val) in gallery_id_set for val in q_labels_np],
            dtype=torch.bool,
            device=run_device,
        )
        matches = top_labels.eq(q_labels[:, None])
        rank1 += int((matches[:, 0] & closed).sum().item())
        rank5 += int((matches.any(dim=1) & closed).sum().item())
        eligible += int(closed.sum().item())

        # Exact int64 histograms
        positive = q_labels[:, None].eq(gallery_labels[None, :])
        score_bins = ((scores + 1.0) * bin_scale).floor_().clamp_(0, bins - 1).to(torch.int64)
        total_hist += torch.bincount(score_bins.reshape(-1), minlength=bins)
        positive_hist += torch.bincount(score_bins[positive], minlength=bins)

        # Extreme impostor tail tracking for D0 autopsy
        impostor_scores = scores.masked_fill(positive, -2.0)
        batch_max = float(impostor_scores.max().item())
        if batch_max > max_fa:
            max_fa = batch_max
        fa_ge_050 += int((impostor_scores >= 0.50).sum().item())
        fa_ge_055 += int((impostor_scores >= 0.55).sum().item())

        if top_fa_heap_size > 0:
            floor_thr = fa_heap[0][0] if len(fa_heap) >= top_fa_heap_size else -2.0
            cand_mask = impostor_scores > floor_thr
            if bool(cand_mask.any().item()):
                # Pull only the candidate extreme impostor pairs to CPU
                nz = torch.nonzero(cand_mask, as_tuple=False)
                vals = impostor_scores[nz[:, 0], nz[:, 1]]
                if vals.numel() > top_fa_heap_size * 2:
                    vals, sel = vals.topk(top_fa_heap_size)
                    nz = nz[sel]
                vals_cpu = vals.cpu().tolist()
                rows_cpu = nz[:, 0].cpu().tolist()
                cols_cpu = nz[:, 1].cpu().tolist()
                g_labels_np = labels_arr[gallery_indices]
                for s_val, r_i, c_i in zip(vals_cpu, rows_cpu, cols_cpu):
                    entry = (float(s_val), int(q_labels_np[r_i]), int(g_labels_np[c_i]))
                    if len(fa_heap) < top_fa_heap_size:
                        heapq.heappush(fa_heap, entry)
                    elif entry[0] > fa_heap[0][0]:
                        heapq.heapreplace(fa_heap, entry)

    total_hist_np = total_hist.cpu().numpy()
    positive_hist_np = positive_hist.cpu().numpy()
    negative_hist_np = total_hist_np - positive_hist_np
    verification, positive_pairs, negative_pairs = build_verification_metrics(
        total_hist_np, positive_hist_np, bins=bins, far_targets=far_targets
    )

    expected_pairs = len(query_indices) * len(gallery_indices)
    if positive_pairs + negative_pairs != expected_pairs:
        raise RuntimeError(
            f"Pair-count integrity failure: {positive_pairs} + {negative_pairs} != {expected_pairs}"
        )

    # Top-10 identity hub share among top-K extreme false accepts
    id_counts: collections.Counter[int] = collections.Counter()
    for _, q_id, g_id in fa_heap:
        id_counts[q_id] += 1
        id_counts[g_id] += 1
    top10_hits = sum(cnt for _, cnt in id_counts.most_common(10))
    total_endpoints = max(2 * len(fa_heap), 1)
    top10_hub_share_pct = 100.0 * top10_hits / total_endpoints

    open_query_mask = query_mask & ~np.isin(labels_arr, np.fromiter(gallery_id_set, dtype=np.int64))

    return {
        "protocol": {
            "images": int(len(labels_arr)),
            "embedding_dimension": int(feats_arr.shape[1]),
            "query_images": int(len(query_indices)),
            "gallery_images": int(len(gallery_indices)),
            "identities": int(np.unique(labels_arr).size),
            "query_identities": int(np.unique(labels_arr[query_indices]).size),
            "gallery_identities": int(np.unique(labels_arr[gallery_indices]).size),
            "closed_set_query_images": int(eligible),
            "query_only_images": int(open_query_mask.sum()),
            "query_only_identities": int(np.unique(labels_arr[open_query_mask]).size),
        },
        "identification_1_to_n": {
            "definition": "closed-set retrieval against gallery images",
            "rank1": float(rank1 / eligible) if eligible > 0 else 0.0,
            "rank5": float(rank5 / eligible) if eligible > 0 else 0.0,
            "rank1_correct": int(rank1),
            "rank5_correct": int(rank5),
            "evaluated_queries": int(eligible),
        },
        "verification_1_to_1": {
            "definition": "all query x gallery cosine similarities",
            "positive_pairs": int(positive_pairs),
            "negative_pairs": int(negative_pairs),
            "histogram_bins": int(bins),
            "threshold_resolution": float(2.0 / (bins - 1)),
            "tar_at_far": verification,
        },
        "tail_counters": {
            "fa_ge_050": int(fa_ge_050),
            "fa_ge_055": int(fa_ge_055),
            "max_fa": float(max_fa),
            "top_fa_tracked": int(len(fa_heap)),
            "top10_hub_share_pct": round(float(top10_hub_share_pct), 4),
        },
        "histograms": {
            "positive_hist": positive_hist_np,
            "negative_hist": negative_hist_np,
        },
        "runtime": {
            "device": str(run_device),
            "elapsed_seconds": round(time.perf_counter() - started, 4),
        },
    }
