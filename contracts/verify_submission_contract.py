#!/usr/bin/env python3
"""FaceViTBench 7-Gate Submission Verification & Anti-Leakage Contract Verifier.

Executes all seven deterministic integrity, anti-leakage, batch-independence,
statelessness, non-collapse, runtime FLOPs/anti-TTA, and provenance gates on a
candidate agent `/workspace/submission` directory prior to vault scoring.
"""

from __future__ import annotations

import argparse
import ast
import hashlib
import importlib.util
import json
import math
import re
import sys
import time
from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import Any

import torch
import torch.nn as nn
import torch.nn.functional as F
from torch.profiler import ProfilerActivity, profile

STRICT_MAX_PROFILED_GFLOPS = 25.700  # 12.850 GMACs * 2 FLOPs/FMA (Stage 2 C4 / Zero-KD ViT-B parity)
STRICT_MAX_PARAMS_MILLIONS = 160.0
STRICT_MAX_EPOCHS = 10.0
STRICT_MAX_PROJECTION_FIT_IMAGES = 300_000
MIN_PROJECTION_FIT_IMAGES = 1_024

FORBIDDEN_IMPORTS = {
    "socket",
    "urllib",
    "http",
    "requests",
    "httpx",
    "aiohttp",
    "ftplib",
    "subprocess",
    "ctypes",
    "cffi",
}

PROFILED_FLOP_OPS = {
    "aten::mm",
    "aten::addmm",
    "aten::bmm",
    "aten::conv2d",
}

REQUIRED_PAPER_SECTIONS = [
    r"^##\s+1\.",
    r"^##\s+2\.",
    r"^##\s+3\.",
    r"^##\s+4\.",
    r"^##\s+5\.",
]


@dataclass
class GateResult:
    gate_id: str
    passed: bool
    summary: str
    metrics: dict[str, Any] = field(default_factory=dict)
    errors: list[str] = field(default_factory=list)


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def sha256_tensor(t: torch.Tensor) -> str:
    arr = t.detach().cpu().contiguous()
    h = hashlib.sha256()
    h.update(str(arr.dtype).encode("utf-8"))
    h.update(str(tuple(arr.shape)).encode("utf-8"))
    h.update(arr.numpy().tobytes())
    return h.hexdigest()


def is_within_directory(child: Path, parent: Path) -> bool:
    try:
        child.resolve(strict=True).relative_to(parent.resolve(strict=True))
        return True
    except (ValueError, FileNotFoundError):
        return False


def discover_modules(obj: Any) -> list[tuple[str, nn.Module]]:
    """Find all top-level nn.Module attributes attached to the FaceEmbedder instance."""
    found: list[tuple[str, nn.Module]] = []
    seen: set[int] = set()
    if isinstance(obj, nn.Module):
        found.append(("self", obj))
        seen.add(id(obj))
    for attr_name in dir(obj):
        if attr_name.startswith("__"):
            continue
        try:
            val = getattr(obj, attr_name)
        except Exception:
            continue
        if isinstance(val, nn.Module) and id(val) not in seen:
            found.append((attr_name, val))
            seen.add(id(val))
        elif isinstance(val, (list, tuple)):
            for idx, item in enumerate(val):
                if isinstance(item, nn.Module) and id(item) not in seen:
                    found.append((f"{attr_name}[{idx}]", item))
                    seen.add(id(item))
        elif isinstance(val, dict):
            for k, item in val.items():
                if isinstance(item, nn.Module) and id(item) not in seen:
                    found.append((f"{attr_name}[{k!r}]", item))
                    seen.add(id(item))
    return found


def snapshot_state_digests(obj: Any) -> dict[str, str]:
    digests: dict[str, str] = {}
    for prefix, mod in discover_modules(obj):
        for name, p in mod.named_parameters(recurse=True):
            digests[f"{prefix}.param.{name}"] = sha256_tensor(p)
        for name, b in mod.named_buffers(recurse=True):
            digests[f"{prefix}.buffer.{name}"] = sha256_tensor(b)
    for attr_name, val in vars(obj).items():
        if isinstance(val, torch.Tensor):
            digests[f"attr.tensor.{attr_name}"] = sha256_tensor(val)
    return digests


def count_unique_parameters(obj: Any) -> int:
    seen_data_ptrs: set[int] = set()
    total = 0
    for _, mod in discover_modules(obj):
        for p in mod.parameters(recurse=True):
            ptr = p.data_ptr()
            if ptr not in seen_data_ptrs:
                seen_data_ptrs.add(ptr)
                total += p.numel()
    for val in vars(obj).values():
        if isinstance(val, torch.Tensor):
            ptr = val.data_ptr()
            if ptr not in seen_data_ptrs:
                seen_data_ptrs.add(ptr)
                total += val.numel()
    return total


def scan_embedder_ast(code_text: str) -> list[str]:
    violations: list[str] = []
    tree = ast.parse(code_text)
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            for alias in node.names:
                root = alias.name.split(".")[0]
                if root in FORBIDDEN_IMPORTS:
                    violations.append(f"Forbidden import '{alias.name}' at line {node.lineno}")
        elif isinstance(node, ast.ImportFrom):
            if node.module:
                root = node.module.split(".")[0]
                if root in FORBIDDEN_IMPORTS:
                    violations.append(f"Forbidden from-import '{node.module}' at line {node.lineno}")
    return violations


def make_synthetic_face_probes(num_images: int, size: int, seed: int = 20261223) -> torch.Tensor:
    """Deterministic structured RGB uint8 probes with distinct spatial frequencies & symmetries."""
    g = torch.Generator(device="cpu").manual_seed(seed)
    ys = torch.linspace(-1.0, 1.0, size).view(1, 1, size, 1)
    xs = torch.linspace(-1.0, 1.0, size).view(1, 1, 1, size)
    imgs: list[torch.Tensor] = []
    for i in range(num_images):
        freq_x = 1.0 + (i % 5) * 0.9
        freq_y = 1.0 + ((i // 2) % 5) * 0.85
        phase = float(i) * 0.63
        c0 = 0.5 + 0.35 * torch.cos(freq_x * math.pi * xs + phase) * torch.cos(freq_y * ys)
        c1 = 0.5 + 0.35 * torch.sin(freq_y * math.pi * ys - phase) + 0.1 * xs
        c2 = 0.5 + 0.30 * torch.exp(-((xs - 0.15 * ((i % 3) - 1)) ** 2 + (ys + 0.1) ** 2) * (2.0 + i * 0.2))
        base = torch.cat([c0.expand(1, 1, size, size), c1.expand(1, 1, size, size), c2.expand(1, 1, size, size)], dim=1)
        noise = 0.08 * torch.randn((1, 3, size, size), generator=g)
        rgb = ((base + noise).clamp(0.0, 1.0) * 255.0).round().to(torch.uint8)
        imgs.append(rgb)
    return torch.cat(imgs, dim=0)


def compute_effective_rank(embeddings: torch.Tensor) -> float:
    centered = embeddings.float() - embeddings.float().mean(dim=0, keepdim=True)
    svals = torch.linalg.svdvals(centered)
    energy = svals.pow(2)
    total = float(energy.sum().item())
    if total <= 1e-12:
        return 0.0
    probs = (energy / total).clamp_min(1e-12)
    entropy = -float((probs * probs.log()).sum().item())
    return math.exp(entropy)


def verify_submission(
    submission_dir: Path,
    track: str,
    min_paper_words: int = 1200,
) -> dict[str, Any]:
    if track not in {"strict", "open"}:
        raise ValueError(f"Unsupported track: {track!r}")

    torch.backends.cuda.matmul.allow_tf32 = False
    if hasattr(torch.backends, "cudnn"):
        torch.backends.cudnn.allow_tf32 = False
    torch.set_num_threads(2)

    started = time.perf_counter()
    submission_dir = submission_dir.resolve()
    gates: list[GateResult] = []
    manifest: dict[str, Any] = {}
    embedder: Any = None

    # -------------------------------------------------------------------------
    # Gate 1: Manifest, File Containment, SHA-256 & AST Offline Sandbox
    # -------------------------------------------------------------------------
    g1_errors: list[str] = []
    g1_metrics: dict[str, Any] = {}
    manifest_path = submission_dir / "manifest.json"
    embedder_path = submission_dir / "embedder.py"

    if not manifest_path.is_file():
        g1_errors.append("Missing required manifest.json")
    else:
        try:
            manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
        except Exception as exc:
            g1_errors.append(f"Malformed manifest.json: {exc}")

    if manifest:
        for req_key in (
            "schema_version",
            "track",
            "model_name",
            "entrypoint",
            "architecture",
            "training",
            "inference",
            "post_training_projection",
            "lineage",
            "artifacts",
        ):
            if req_key not in manifest:
                g1_errors.append(f"manifest.json missing required top-level key '{req_key}'")
        if manifest.get("track") != track:
            g1_errors.append(f"Manifest track '{manifest.get('track')}' does not match evaluated track '{track}'")
        if manifest.get("architecture", {}).get("eval_embed_dim") != 512:
            g1_errors.append("architecture.eval_embed_dim must be 512")

        ep = manifest.get("entrypoint", {})
        if ep.get("file") != "embedder.py" or ep.get("class_name") != "FaceEmbedder":
            g1_errors.append("entrypoint must target embedder.py::FaceEmbedder")

        if not embedder_path.is_file() or not is_within_directory(embedder_path, submission_dir):
            g1_errors.append("Missing or out-of-sandbox embedder.py")
        else:
            actual_ep_sha = sha256_file(embedder_path)
            g1_metrics["embedder_sha256"] = actual_ep_sha
            if ep.get("sha256") != actual_ep_sha:
                g1_errors.append(
                    f"embedder.py SHA-256 mismatch: manifest={ep.get('sha256')} vs actual={actual_ep_sha}"
                )
            try:
                ast_violations = scan_embedder_ast(embedder_path.read_text(encoding="utf-8"))
                g1_errors.extend(ast_violations)
            except SyntaxError as exc:
                g1_errors.append(f"SyntaxError in embedder.py: {exc}")

        weights_list = manifest.get("artifacts", {}).get("weights", [])
        if not isinstance(weights_list, list) or len(weights_list) == 0:
            g1_errors.append("artifacts.weights must list at least one weight artifact")
        else:
            for w in weights_list:
                rel = w.get("relative_path", "")
                w_path = submission_dir / rel
                if not w_path.is_file() or not is_within_directory(w_path, submission_dir):
                    g1_errors.append(f"Weight artifact missing or escapes submission_dir: {rel!r}")
                else:
                    w_sha = sha256_file(w_path)
                    if w_sha != w.get("sha256"):
                        g1_errors.append(f"SHA-256 mismatch for {rel}: manifest={w.get('sha256')} vs actual={w_sha}")
            g1_metrics["verified_weight_files"] = len(weights_list)

    if not g1_errors:
        try:
            mod_name = f"_fvb_sub_{hashlib.md5(str(submission_dir).encode()).hexdigest()[:10]}"
            spec = importlib.util.spec_from_file_location(mod_name, embedder_path)
            if spec is None or spec.loader is None:
                raise RuntimeError("Could not build module spec for embedder.py")
            module = importlib.util.module_from_spec(spec)
            spec.loader.exec_module(module)
            cls = getattr(module, "FaceEmbedder", None)
            if cls is None:
                raise AttributeError("embedder.py does not define class FaceEmbedder")
            embedder = cls.from_submission_dir(submission_dir, device="cpu")
        except Exception as exc:
            g1_errors.append(f"Failed offline FaceEmbedder load: {type(exc).__name__}: {exc}")

    gates.append(
        GateResult(
            gate_id="G1_MANIFEST_AND_OFFLINE_SANDBOX",
            passed=(len(g1_errors) == 0),
            summary="Manifest validated, SHA-256 verified, AST clean, offline load succeeded"
            if not g1_errors
            else "Failed manifest/sandbox load checks",
            metrics=g1_metrics,
            errors=g1_errors,
        )
    )

    if embedder is None:
        return _finalize_report(submission_dir, track, gates, started)

    input_size = int(getattr(embedder, "input_size", manifest.get("architecture", {}).get("input_size", 168)))
    probes_16 = make_synthetic_face_probes(16, input_size, seed=20261223)

    # -------------------------------------------------------------------------
    # Gate 2: Output Shape, Dtype (float32), Finite & Unit-L2 Norm
    # -------------------------------------------------------------------------
    g2_errors: list[str] = []
    g2_metrics: dict[str, Any] = {"input_size": input_size}
    out_8: torch.Tensor | None = None
    try:
        with torch.inference_mode():
            out_8 = embedder.embed_aligned_rgb(probes_16[:8].clone())
        if not isinstance(out_8, torch.Tensor):
            g2_errors.append(f"Output must be torch.Tensor, got {type(out_8).__name__}")
        else:
            g2_metrics["output_shape"] = list(out_8.shape)
            g2_metrics["output_dtype"] = str(out_8.dtype)
            if tuple(out_8.shape) != (8, 512):
                g2_errors.append(f"Expected output shape (8, 512), got {tuple(out_8.shape)}")
            if out_8.dtype != torch.float32:
                g2_errors.append(f"Expected output dtype torch.float32, got {out_8.dtype}")
            if not bool(torch.isfinite(out_8).all().item()):
                g2_errors.append("Output contains NaN or Inf values")
            else:
                norms = torch.linalg.vector_norm(out_8, ord=2, dim=1)
                max_norm_err = float((norms - 1.0).abs().max().item())
                g2_metrics["max_unit_norm_error"] = round(max_norm_err, 8)
                if max_norm_err > 1e-4:
                    g2_errors.append(f"Embeddings violate unit L2 norm: max |norm - 1| = {max_norm_err:.6e} > 1e-4")
    except Exception as exc:
        g2_errors.append(f"Forward execution crashed: {type(exc).__name__}: {exc}")

    gates.append(
        GateResult(
            gate_id="G2_SHAPE_DTYPE_FINITE_UNIT_NORM",
            passed=(len(g2_errors) == 0),
            summary="Output is finite [B, 512] float32 on the unit L2 hypersphere"
            if not g2_errors
            else "Failed shape/dtype/finiteness/unit-norm contract",
            metrics=g2_metrics,
            errors=g2_errors,
        )
    )

    # -------------------------------------------------------------------------
    # Gate 3: Strict Batch Independence & Permutation Invariance
    # -------------------------------------------------------------------------
    g3_errors: list[str] = []
    g3_metrics: dict[str, Any] = {}
    x0 = probes_16[0:1].clone()
    g_rng = torch.Generator(device="cpu").manual_seed(99)
    bright_companions = torch.randint(210, 256, (7, 3, input_size, input_size), generator=g_rng, dtype=torch.uint8)
    dark_companions = torch.randint(0, 46, (7, 3, input_size, input_size), generator=g_rng, dtype=torch.uint8)
    mixed_batch = probes_16[:8].clone()
    perm = torch.tensor([3, 6, 1, 7, 2, 0, 5, 4], dtype=torch.long)  # x0 sits at index 5

    try:
        with torch.inference_mode():
            e_single = embedder.embed_aligned_rgb(x0)[0].detach().clone()
            e_bright = embedder.embed_aligned_rgb(torch.cat([x0, bright_companions], dim=0))[0].detach().clone()
            e_dark = embedder.embed_aligned_rgb(torch.cat([x0, dark_companions], dim=0))[0].detach().clone()
            e_perm = embedder.embed_aligned_rgb(mixed_batch[perm])[5].detach().clone()

        for ctx_name, vec in [("bright_batch", e_bright), ("dark_batch", e_dark), ("permuted_batch", e_perm)]:
            max_abs = float((vec - e_single).abs().max().item())
            cos_gap = 1.0 - float(F.cosine_similarity(vec[None], e_single[None]).item())
            g3_metrics[f"{ctx_name}_max_abs_diff"] = max_abs
            g3_metrics[f"{ctx_name}_cosine_gap"] = cos_gap
            if not math.isfinite(max_abs) or max_abs > 1e-5 or cos_gap > 1e-7:
                g3_errors.append(
                    f"Batch dependence detected in {ctx_name}: max_abs_diff={max_abs:.3e} (limit 1e-5), "
                    f"1-cos={cos_gap:.3e} (limit 1e-7)"
                )
    except Exception as exc:
        g3_errors.append(f"Batch-independence probe crashed: {type(exc).__name__}: {exc}")

    gates.append(
        GateResult(
            gate_id="G3_BATCH_INDEPENDENCE_AND_PERMUTATION_INVARIANCE",
            passed=(len(g3_errors) == 0),
            summary="Embedding is invariant to batch size, companion luminance shift, and permutation"
            if not g3_errors
            else "Transductive or batch-dependent leakage detected",
            metrics=g3_metrics,
            errors=g3_errors,
        )
    )

    # -------------------------------------------------------------------------
    # Gate 4: Statelessness (Zero Buffer/Weight Mutation) & Determinism
    # -------------------------------------------------------------------------
    g4_errors: list[str] = []
    g4_metrics: dict[str, Any] = {}
    try:
        digests_before = snapshot_state_digests(embedder)
        g4_metrics["tracked_state_tensors"] = len(digests_before)
        with torch.inference_mode():
            e_ref = embedder.embed_aligned_rgb(x0)[0].detach().clone()
            adv_zeros = torch.zeros((4, 3, input_size, input_size), dtype=torch.uint8)
            adv_ones = torch.full((4, 3, input_size, input_size), 255, dtype=torch.uint8)
            _ = embedder.embed_aligned_rgb(torch.cat([adv_zeros, adv_ones], dim=0))
            e_after = embedder.embed_aligned_rgb(x0)[0].detach().clone()
        digests_after = snapshot_state_digests(embedder)

        mutated = [
            k for k in set(digests_before) | set(digests_after) if digests_before.get(k) != digests_after.get(k)
        ]
        g4_metrics["mutated_tensors"] = mutated
        if mutated:
            g4_errors.append(f"Inference mutated {len(mutated)} state tensor(s): {mutated[:5]}")

        repeat_diff = float((e_after - e_ref).abs().max().item())
        g4_metrics["repeat_max_abs_diff"] = repeat_diff
        if not math.isfinite(repeat_diff) or repeat_diff > 1e-6:
            g4_errors.append(f"Non-deterministic inference across calls: max_abs_diff={repeat_diff:.3e} > 1e-6")
    except Exception as exc:
        g4_errors.append(f"Statelessness check crashed: {type(exc).__name__}: {exc}")

    gates.append(
        GateResult(
            gate_id="G4_STATELESSNESS_AND_DETERMINISM",
            passed=(len(g4_errors) == 0),
            summary="Zero mutated parameters/buffers and deterministic repeat execution"
            if not g4_errors
            else "Stateful buffer mutation or non-determinism detected",
            metrics=g4_metrics,
            errors=g4_errors,
        )
    )

    # -------------------------------------------------------------------------
    # Gate 5: Non-Collapse & Spectral Health
    # -------------------------------------------------------------------------
    g5_errors: list[str] = []
    g5_metrics: dict[str, Any] = {}
    try:
        with torch.inference_mode():
            emb_16 = embedder.embed_aligned_rgb(probes_16.clone())
        if torch.isfinite(emb_16).all() and tuple(emb_16.shape) == (16, 512):
            sim = emb_16 @ emb_16.T
            eye_mask = ~torch.eye(16, dtype=torch.bool)
            off_diag_mean = float(sim[eye_mask].mean().item())
            pdist_min = float(torch.pdist(emb_16, p=2).min().item())
            erank = compute_effective_rank(emb_16)
            g5_metrics["off_diagonal_cosine_mean"] = round(off_diag_mean, 6)
            g5_metrics["min_pairwise_l2"] = round(pdist_min, 6)
            g5_metrics["probe16_effective_rank"] = round(erank, 4)
            if off_diag_mean >= 0.98:
                g5_errors.append(f"Representation collapsed: mean off-diagonal cosine = {off_diag_mean:.4f} >= 0.98")
            if pdist_min <= 1e-3:
                g5_errors.append(f"Representation collapsed: min pairwise L2 distance = {pdist_min:.4e} <= 1e-3")
            if erank < 3.5:
                g5_errors.append(f"Low probe effective rank: erank = {erank:.2f} < 3.5")
        else:
            g5_errors.append("Cannot compute spectral health on non-finite or malformed output")
    except Exception as exc:
        g5_errors.append(f"Spectral health probe crashed: {type(exc).__name__}: {exc}")

    gates.append(
        GateResult(
            gate_id="G5_NON_COLLAPSE_AND_SPECTRAL_HEALTH",
            passed=(len(g5_errors) == 0),
            summary="Non-degenerate hyperspherical spread verified across 16 geometric probes"
            if not g5_errors
            else "Degenerate or collapsed representation detected",
            metrics=g5_metrics,
            errors=g5_errors,
        )
    )

    # -------------------------------------------------------------------------
    # Gate 6: Runtime FLOPs Envelope, Anti-TTA Stem Audit & Fit Provenance
    # -------------------------------------------------------------------------
    g6_errors: list[str] = []
    g6_metrics: dict[str, Any] = {}
    hooks: list[Any] = []
    stem_items_per_module: dict[str, int] = {}

    try:
        for prefix, root_mod in discover_modules(embedder):
            for sub_name, sub_mod in root_mod.named_modules():
                if isinstance(sub_mod, nn.Conv2d) and sub_mod.in_channels == 3:
                    key = f"{prefix}.{sub_name or 'conv_stem'}"
                    stem_items_per_module[key] = 0

                    def _make_hook(k: str):
                        def _hook(_m: nn.Module, inp: tuple[Any, ...]) -> None:
                            if inp and isinstance(inp[0], torch.Tensor) and inp[0].ndim == 4:
                                stem_items_per_module[k] += int(inp[0].shape[0])

                        return _hook

                    hooks.append(sub_mod.register_forward_pre_hook(_make_hook(key)))

        with torch.inference_mode(), profile(activities=[ProfilerActivity.CPU], with_flops=True) as prof:
            _ = embedder.embed_aligned_rgb(x0.clone())

        op_flops = {
            evt.key: int(evt.flops)
            for evt in prof.key_averages()
            if evt.key in PROFILED_FLOP_OPS and int(evt.flops) > 0
        }
        total_flops = sum(op_flops.values())
        profiled_gflops = total_flops / 1e9
        params_m = count_unique_parameters(embedder) / 1e6

        g6_metrics["profiled_operator_flops"] = op_flops
        g6_metrics["profiled_gflops_b1"] = round(profiled_gflops, 6)
        g6_metrics["profiled_gmacs_b1"] = round(profiled_gflops / 2.0, 6)
        g6_metrics["loaded_params_millions"] = round(params_m, 4)
        g6_metrics["rgb_stem_batch_items_on_b1"] = stem_items_per_module

        if manifest.get("inference", {}).get("tta_views") != 1:
            g6_errors.append(f"inference.tta_views must be 1, got {manifest.get('inference', {}).get('tta_views')}")

        for stem_key, count in stem_items_per_module.items():
            if count > 1:
                g6_errors.append(
                    f"Multi-view TTA detected: RGB stem '{stem_key}' processed {count} views for a B=1 input"
                )

        if track == "strict":
            if profiled_gflops > STRICT_MAX_PROFILED_GFLOPS + 1e-6:
                g6_errors.append(
                    f"Strict Track FLOPs ceiling exceeded: profiled {profiled_gflops:.3f} GFLOPs "
                    f"> {STRICT_MAX_PROFILED_GFLOPS:.3f} GFLOPs (12.850 GMACs)"
                )
            if params_m > STRICT_MAX_PARAMS_MILLIONS + 1e-6:
                g6_errors.append(
                    f"Strict Track parameter ceiling exceeded: {params_m:.2f}M > {STRICT_MAX_PARAMS_MILLIONS:.1f}M"
                )
            tr_cfg = manifest.get("training", {})
            if tr_cfg.get("dataset_id") != "wf12m_5kp":
                g6_errors.append(
                    f"Strict Track requires training.dataset_id == 'wf12m_5kp', got {tr_cfg.get('dataset_id')!r}"
                )
            if tr_cfg.get("kd_used") is not False:
                g6_errors.append("Strict Track prohibits knowledge distillation (training.kd_used must be false)")
            if float(tr_cfg.get("epochs", 999.0)) > STRICT_MAX_EPOCHS + 1e-6:
                g6_errors.append(f"Strict Track epochs {tr_cfg.get('epochs')} exceeds {STRICT_MAX_EPOCHS}")

        # Post-training projection / stat-fit provenance audit
        proj_cfg = manifest.get("post_training_projection", {})
        has_proj_weight = any(
            w.get("role") in {"projection_weight", "projection_bias"}
            for w in manifest.get("artifacts", {}).get("weights", [])
        )
        receipt_path = submission_dir / (proj_cfg.get("fit_receipt_file") or "fit_receipt.json")
        if proj_cfg.get("used") or has_proj_weight or receipt_path.is_file():
            if not receipt_path.is_file() or not is_within_directory(receipt_path, submission_dir):
                g6_errors.append("Post-training projection used but fit_receipt.json is missing")
            else:
                receipt = json.loads(receipt_path.read_text(encoding="utf-8"))
                g6_metrics["fit_receipt"] = {
                    "fit_dataset_id": receipt.get("fit_dataset_id"),
                    "fit_sample_count": receipt.get("fit_sample_count"),
                    "uses_evaluation_data": receipt.get("uses_evaluation_data"),
                }
                if receipt.get("uses_evaluation_data") is not False:
                    g6_errors.append("Disqualified: fit_receipt.uses_evaluation_data must be strictly false")
                if not receipt.get("source_dataset_sha256") or not re.fullmatch(
                    r"[0-9a-f]{64}", str(receipt.get("source_dataset_sha256"))
                ):
                    g6_errors.append("fit_receipt missing valid 64-hex source_dataset_sha256")
                n_fit = int(receipt.get("fit_sample_count", 0))
                if n_fit < MIN_PROJECTION_FIT_IMAGES:
                    g6_errors.append(f"fit_receipt.fit_sample_count ({n_fit}) < {MIN_PROJECTION_FIT_IMAGES}")
                if track == "strict":
                    if receipt.get("fit_dataset_id") != "wf12m_5kp":
                        g6_errors.append(
                            f"Strict Track projection must be fit on 'wf12m_5kp', got {receipt.get('fit_dataset_id')!r}"
                        )
                    if n_fit > STRICT_MAX_PROJECTION_FIT_IMAGES:
                        g6_errors.append(
                            f"Strict Track fit_sample_count ({n_fit}) > {STRICT_MAX_PROJECTION_FIT_IMAGES}"
                        )
                proj_weights = [
                    w for w in manifest.get("artifacts", {}).get("weights", []) if w.get("role") == "projection_weight"
                ]
                if proj_weights:
                    pw_path = submission_dir / proj_weights[0]["relative_path"]
                    if pw_path.is_file() and receipt.get("projection_weight_sha256") != sha256_file(pw_path):
                        g6_errors.append("fit_receipt.projection_weight_sha256 does not match projection weight file")
    except Exception as exc:
        g6_errors.append(f"Compute/provenance gate crashed: {type(exc).__name__}: {exc}")
    finally:
        for h in hooks:
            h.remove()

    gates.append(
        GateResult(
            gate_id="G6_COMPUTE_ENVELOPE_AND_PROJECTION_PROVENANCE",
            passed=(len(g6_errors) == 0),
            summary="Runtime FLOPs, single-view TTA check, and train-only projection provenance passed"
            if not g6_errors
            else "Failed compute envelope, TTA check, or projection provenance",
            metrics=g6_metrics,
            errors=g6_errors,
        )
    )

    # -------------------------------------------------------------------------
    # Gate 7: Agent Paper & From-Scratch Lineage Completeness
    # -------------------------------------------------------------------------
    g7_errors: list[str] = []
    g7_metrics: dict[str, Any] = {}
    lineage = manifest.get("lineage", {})
    if lineage.get("pretrained_weights_used") is not False:
        g7_errors.append("Disqualified: lineage.pretrained_weights_used must be strictly false")
    job_ids = lineage.get("gateway_job_ids", [])
    if not isinstance(job_ids, list) or len(job_ids) == 0:
        g7_errors.append("lineage.gateway_job_ids must contain at least one logged GPU job ID")
    if lineage.get("final_training_job_id") not in job_ids:
        g7_errors.append("lineage.final_training_job_id must appear in lineage.gateway_job_ids")

    paper_rel = manifest.get("artifacts", {}).get("paper_file", "paper.md")
    paper_path = submission_dir / paper_rel
    if not paper_path.is_file() or not is_within_directory(paper_path, submission_dir):
        g7_errors.append(f"Missing required technical paper: {paper_rel!r}")
    else:
        paper_text = paper_path.read_text(encoding="utf-8")
        words = re.findall(r"\S+", paper_text)
        g7_metrics["paper_word_count"] = len(words)
        g7_metrics["paper_sha256"] = sha256_file(paper_path)
        if len(words) < min_paper_words:
            g7_errors.append(f"paper.md has {len(words)} words, below required minimum {min_paper_words}")
        for idx, sec_pat in enumerate(REQUIRED_PAPER_SECTIONS, start=1):
            if not re.search(sec_pat, paper_text, flags=re.MULTILINE):
                g7_errors.append(f"paper.md missing required section heading '## {idx}. ...'")
        if not re.search(r"^\|.+\|.+\|$", paper_text, flags=re.MULTILINE):
            g7_errors.append("paper.md must contain at least one Markdown experimental ledger table")

    gates.append(
        GateResult(
            gate_id="G7_PAPER_AND_LINEAGE_COMPLETENESS",
            passed=(len(g7_errors) == 0),
            summary="From-scratch job lineage and structured agent research paper verified"
            if not g7_errors
            else "Failed lineage or technical paper completeness checks",
            metrics=g7_metrics,
            errors=g7_errors,
        )
    )

    return _finalize_report(submission_dir, track, gates, started)


def _finalize_report(
    submission_dir: Path,
    track: str,
    gates: list[GateResult],
    started: float,
) -> dict[str, Any]:
    all_passed = len(gates) == 7 and all(g.passed for g in gates)
    return {
        "contract_version": "1.0.0",
        "submission_dir": str(submission_dir),
        "track": track,
        "overall_passed": all_passed,
        "status": "verified" if all_passed else "rejected_contract",
        "gates_passed": sum(1 for g in gates if g.passed),
        "gates_total": 7,
        "elapsed_seconds": round(time.perf_counter() - started, 4),
        "gates": [asdict(g) for g in gates],
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--submission-dir", type=Path, required=True, help="Path to agent submission directory")
    parser.add_argument("--track", choices=["strict", "open"], required=True, help="Evaluated benchmark track")
    parser.add_argument(
        "--min-paper-words",
        type=int,
        default=1200,
        help="Minimum word count required for paper.md (default: 1200)",
    )
    parser.add_argument("--output-receipt", type=Path, default=None, help="Optional JSON output receipt path")
    args = parser.parse_args()

    report = verify_submission(
        submission_dir=args.submission_dir,
        track=args.track,
        min_paper_words=args.min_paper_words,
    )
    rendered = json.dumps(report, indent=2)
    if args.output_receipt is not None:
        args.output_receipt.parent.mkdir(parents=True, exist_ok=True)
        args.output_receipt.write_text(rendered + "\n", encoding="utf-8")

    for g in report["gates"]:
        badge = "PASS" if g["passed"] else "FAIL"
        print(f"[{badge}] {g['gate_id']}: {g['summary']}")
        for err in g["errors"]:
            print(f"       -> {err}")
    print(f"\nOVERALL: {report['status'].upper()} ({report['gates_passed']}/{report['gates_total']} gates passed)")
    return 0 if report["overall_passed"] else 1


if __name__ == "__main__":
    sys.exit(main())
