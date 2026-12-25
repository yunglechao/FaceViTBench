"""D0 Hyperspherical Tail Geometry Autopsy (strictly diagnostic telemetry).

Computes exact effective rank (centered & uncentered), mean-vector cone norm,
genuine/impostor moments & excess kurtosis, genuine tail z-score at FAR=1e-7,
counterfactual threshold sensitivity, and top-10 hub concentration.
"""

from __future__ import annotations

import math
from typing import Any

import numpy as np


def hist_moments_and_quantiles(
    hist: np.ndarray,
    bins: int = 200001,
    quantiles: list[float] | None = None,
) -> dict[str, Any]:
    """Exact moments (mean, std, skewness, excess kurtosis) and quantiles from int64 cosine histogram."""
    if quantiles is None:
        quantiles = [0.01, 0.02, 0.05, 0.5, 0.99, 0.999]
    hist_i64 = np.asarray(hist, dtype=np.int64)
    total = int(hist_i64.sum(dtype=np.int64))
    if total == 0:
        return {"count": 0}
    step = 2.0 / (bins - 1)
    centers = np.clip(-1.0 + (np.arange(bins, dtype=np.float64) + 0.5) * step, -1.0, 1.0)
    probs = hist_i64.astype(np.float64) / float(total)
    mean = float(np.dot(probs, centers))
    diff = centers - mean
    var = float(np.dot(probs, diff * diff))
    std = math.sqrt(max(var, 0.0))
    skew = float(np.dot(probs, diff**3) / max(std**3, 1e-18))
    excess_kurt = float(np.dot(probs, diff**4) / max(std**4, 1e-18) - 3.0)

    cdf = np.cumsum(hist_i64, dtype=np.int64)
    q_out: dict[str, float] = {}
    for q in quantiles:
        target = int(math.ceil(q * total))
        idx = int(np.searchsorted(cdf, target, side="left"))
        idx = min(max(idx, 0), bins - 1)
        q_out[str(q)] = float(-1.0 + idx * step)

    return {
        "count": total,
        "mean": mean,
        "std": std,
        "skewness": skew,
        "excess_kurtosis": excess_kurt,
        "quantiles": q_out,
    }


def compute_embedding_isotropy(features: np.ndarray) -> dict[str, float]:
    """Compute effective rank (uncentered & centered), cone norm, and top-k spectral energy."""
    x = np.asarray(features, dtype=np.float64)
    norms = np.linalg.norm(x, axis=1, keepdims=True)
    u = x / np.maximum(norms, 1e-12)
    mean_vec = u.mean(axis=0)
    mean_norm = float(np.linalg.norm(mean_vec))

    gram_u = (u.T @ u) / float(u.shape[0])
    ev_u = np.maximum(np.linalg.eigvalsh(gram_u)[::-1], 1e-15)
    p_u = ev_u / ev_u.sum()
    erank_u = float(np.exp(-np.sum(p_u * np.log(p_u))))

    uc = u - mean_vec[None, :]
    gram_c = (uc.T @ uc) / float(u.shape[0])
    ev_c = np.maximum(np.linalg.eigvalsh(gram_c)[::-1], 1e-15)
    p_c = ev_c / ev_c.sum()
    erank_c = float(np.exp(-np.sum(p_c * np.log(p_c))))

    return {
        "num_images": int(u.shape[0]),
        "dim": int(u.shape[1]),
        "mean_vector_norm": mean_norm,
        "implied_mean_cosine_approx": float(mean_norm**2),
        "uncentered_erank": erank_u,
        "centered_erank": erank_c,
        "top1_energy_share": float(ev_u[0] / ev_u.sum()),
        "top10_energy_share": float(ev_u[: min(10, ev_u.size)].sum() / ev_u.sum()),
        "top50_energy_share": float(ev_u[: min(50, ev_u.size)].sum() / ev_u.sum()),
        "isotropic_std_theory": float(1.0 / math.sqrt(u.shape[1])),
        "erank_std_theory": float(1.0 / math.sqrt(max(erank_c, 1.0))),
    }


def _lookup_operating_point(tar_rows: list[dict[str, Any]], target_far: float) -> dict[str, Any] | None:
    for row in tar_rows:
        if abs(float(row["target_far"]) - target_far) <= target_far * 1e-6:
            return row
    return None


def run_d0_tail_autopsy(
    features: np.ndarray,
    ins2_result: dict[str, Any],
    *,
    svd_l2_erank: float | None = None,
) -> dict[str, Any]:
    """Assemble full D0 tail geometry autopsy + compact leaderboard_entry `d0_autopsy` summary."""
    bins = int(ins2_result["verification_1_to_1"]["histogram_bins"])
    pos_hist = ins2_result["histograms"]["positive_hist"]
    neg_hist = ins2_result["histograms"]["negative_hist"]
    tar_rows = ins2_result["verification_1_to_1"]["tar_at_far"]

    isotropy = compute_embedding_isotropy(features)
    gen_dist = hist_moments_and_quantiles(pos_hist, bins=bins, quantiles=[0.001, 0.01, 0.02, 0.05, 0.1, 0.5])
    imp_dist = hist_moments_and_quantiles(
        neg_hist, bins=bins, quantiles=[0.5, 0.99, 0.999, 0.9999, 0.99999, 0.999999]
    )

    op_1e7 = _lookup_operating_point(tar_rows, 1e-7)
    op_1e8 = _lookup_operating_point(tar_rows, 1e-8)
    thr_1e7 = float(op_1e7["threshold"]) if op_1e7 is not None else None
    thr_1e8 = float(op_1e8["threshold"]) if op_1e8 is not None else None
    tar_1e7 = float(op_1e7["tar"]) if op_1e7 is not None else None

    zscore = None
    counterfactual_tar_minus_002 = None
    if thr_1e7 is not None and gen_dist.get("std", 0.0) > 1e-12:
        zscore = (float(gen_dist["mean"]) - thr_1e7) / float(gen_dist["std"])
        # Counterfactual TAR if impostor threshold improved by -0.02
        step = 2.0 / (bins - 1)
        cf_idx = int(min(max(math.floor(((thr_1e7 - 0.02) + 1.0) / step), 0), bins - 1))
        pos_total = max(int(pos_hist.sum(dtype=np.int64)), 1)
        counterfactual_tar_minus_002 = float(pos_hist[cf_idx:].sum(dtype=np.int64) / pos_total)

    tail_counters = ins2_result.get("tail_counters", {})
    leaderboard_d0 = {
        "svd_l2_erank": round(float(svd_l2_erank), 4) if svd_l2_erank is not None else None,
        "centered_erank_512": round(float(isotropy["centered_erank"]), 4),
        "mean_vector_norm": round(float(isotropy["mean_vector_norm"]), 6),
        "impostor_mean": round(float(imp_dist["mean"]), 6) if "mean" in imp_dist else None,
        "impostor_std": round(float(imp_dist["std"]), 6) if "std" in imp_dist else None,
        "impostor_excess_kurtosis": round(float(imp_dist["excess_kurtosis"]), 4)
        if "excess_kurtosis" in imp_dist
        else None,
        "thr_1e7": round(thr_1e7, 5) if thr_1e7 is not None else None,
        "thr_1e8": round(thr_1e8, 5) if thr_1e8 is not None else None,
        "genuine_mean": round(float(gen_dist["mean"]), 6) if "mean" in gen_dist else None,
        "genuine_std": round(float(gen_dist["std"]), 6) if "std" in gen_dist else None,
        "genuine_tail_zscore": round(float(zscore), 4) if zscore is not None else None,
        "top10_hub_share_pct": tail_counters.get("top10_hub_share_pct"),
    }

    return {
        "diagnostic_only": True,
        "anti_leakage_note": "Audit telemetry only. Never feed INS2 pairs, hubs, or thresholds back into training.",
        "isotropy": isotropy,
        "genuine_distribution": gen_dist,
        "impostor_distribution": imp_dist,
        "tail_counters": tail_counters,
        "fnmr_1e7": round(1.0 - tar_1e7, 6) if tar_1e7 is not None else None,
        "counterfactual_tar_at_thr_minus_002": round(counterfactual_tar_minus_002, 6)
        if counterfactual_tar_minus_002 is not None
        else None,
        "leaderboard_d0": leaderboard_d0,
    }
