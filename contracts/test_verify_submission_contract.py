"""Adversarial & compliant unit tests for FaceViTBench's 7-Gate Verification Contract
and public zero-leakage sanitization across the entire FaceViTBench directory.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path
from typing import Any

import pytest
import torch
import torch.nn as nn

sys.path.insert(0, str(Path(__file__).resolve().parent))
from verify_submission_contract import sha256_file, verify_submission

FACEVITBENCH_ROOT = Path(__file__).resolve().parents[1]

SANITATION_PATTERNS = [
    (r"\b172\.16\.\d+\.\d+\b", "private IP 172.16.x.x"),
    (r"\b10\.9\.\d+\.\d+\b", "private IP 10.9.x.x"),
    (r"\b" + "yongle" + "zhao" + r"\b", "personal username"),
    (r"/face/" + "facedata", "internal server path"),
    (r"/zc" + "space/", "internal server path"),
    (r"/mnt/" + "cosdisk", "internal server path"),
    (r"\bb128\b|\bb84\b", "internal host alias"),
    (r"\bl21\b|l21_|_l21", "internal host alias"),
    (r"\bnjv4\b|\bxj100w\b", "internal dataset codename"),
]


COMPLIANT_EMBEDDER_CODE = '''from pathlib import Path
import torch
import torch.nn as nn
import torch.nn.functional as F


class TinyViTBackbone(nn.Module):
    def __init__(self, image_size: int = 112, patch_size: int = 14, dim: int = 128, out_dim: int = 1024):
        super().__init__()
        num_patches = (image_size // patch_size) ** 2
        self.patch_embed = nn.Conv2d(3, dim, kernel_size=patch_size, stride=patch_size)
        self.norm1 = nn.LayerNorm(dim)
        self.fc1 = nn.Linear(dim, dim * 2)
        self.fc2 = nn.Linear(dim * 2, dim)
        self.head = nn.Linear(num_patches * dim, out_dim, bias=False)
        self.bn2 = nn.BatchNorm1d(out_dim)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        tokens = self.patch_embed(x).flatten(2).transpose(1, 2)
        tokens = tokens + self.fc2(F.gelu(self.fc1(self.norm1(tokens))))
        flat = tokens.reshape(tokens.shape[0], -1)
        return self.bn2(self.head(flat))


class FaceEmbedder:
    input_size: int = 112
    embed_dim: int = 512

    def __init__(self, model: nn.Module, proj_w: torch.Tensor):
        self.model = model.eval()
        self.proj_w = proj_w

    @classmethod
    def from_submission_dir(cls, submission_dir: Path, device: str | torch.device = "cpu") -> "FaceEmbedder":
        ckpt = torch.load(submission_dir / "weights" / "model.pt", map_location=device, weights_only=True)
        proj = torch.load(submission_dir / "weights" / "svd_512.pt", map_location=device, weights_only=True)
        net = TinyViTBackbone()
        net.load_state_dict(ckpt)
        net.to(device).eval()
        return cls(net, proj.to(device=device, dtype=torch.float32))

    @torch.inference_mode()
    def embed_aligned_rgb(self, images_rgb_uint8: torch.Tensor) -> torch.Tensor:
        x = (images_rgb_uint8.to(torch.float32) - 123.0) / 100.0
        if x.shape[-1] != self.input_size or x.shape[-2] != self.input_size:
            x = F.interpolate(x, size=(self.input_size, self.input_size), mode="bilinear", align_corners=False)
        h = F.normalize(self.model(x).float(), p=2, dim=1)
        y = h @ self.proj_w.T
        return F.normalize(y, p=2, dim=1)
'''


def _make_valid_paper(min_words: int = 1300) -> str:
    filler = (
        "We systematically evaluated hyperspherical geometry, effective rank, residual LayerScale "
        "stabilization, multiplicative gated feed-forward layers, orthogonalized matrix updates, "
        "decoupled wide classification bottlenecks compressed via strictly train-fitted uncentered "
        "singular value decomposition, and extreme-tail nearest-impostor repulsion under fixed compute. "
    )
    body = filler * ((min_words // 35) + 5)
    return f"""# Autonomous From-Scratch Face Representation Discovery

## 1. Abstract & Final Model Summary
{body[:1800]}

## 2. Compute Budget Allocation & Experimental Trajectory

| Job ID | GPU-Hours | Config | Sanity Val | Decision |
|---|---:|---|---:|---|
| `job_001` | 12.0 | Baseline ViT-B 512-d | 90.94% | Baseline |
| `job_002` | 44.5 | Wide-Head 1024 + Train-SVD512 | 96.18% | Promoted |

{body[1800:3600]}

## 3. Architecture, Head Geometry & Training Objective
{body[3600:5400]}

## 4. Negative Results, Failure Autopsies & Debugging Lessons
{body[5400:7200]}

## 5. Verification Integrity & Limitations
{body[7200:]}
"""


def _build_submission(
    tmp_path: Path,
    *,
    track: str = "strict",
    embedder_code: str = COMPLIANT_EMBEDDER_CODE,
    manifest_overrides: dict[str, Any] | None = None,
    receipt_overrides: dict[str, Any] | None = None,
    include_fit_receipt: bool = True,
    paper_text: str | None = None,
) -> Path:
    sub = tmp_path / "submission"
    weights_dir = sub / "weights"
    weights_dir.mkdir(parents=True, exist_ok=True)

    torch.manual_seed(3407)
    # Construct model weights synchronously matching TinyViTBackbone
    num_patches = (112 // 14) ** 2
    dim, out_dim = 128, 1024

    class _RefNet(nn.Module):
        def __init__(self) -> None:
            super().__init__()
            self.patch_embed = nn.Conv2d(3, dim, kernel_size=14, stride=14)
            self.norm1 = nn.LayerNorm(dim)
            self.fc1 = nn.Linear(dim, dim * 2)
            self.fc2 = nn.Linear(dim * 2, dim)
            self.head = nn.Linear(num_patches * dim, out_dim, bias=False)
            self.bn2 = nn.BatchNorm1d(out_dim)

    net = _RefNet().eval()
    ckpt_path = weights_dir / "model.pt"
    torch.save(net.state_dict(), ckpt_path)

    q, _ = torch.linalg.qr(torch.randn(out_dim, 512))
    proj_w = q.T.contiguous()  # [512, 1024] orthonormal rows
    proj_path = weights_dir / "svd_512.pt"
    torch.save(proj_w, proj_path)

    embedder_file = sub / "embedder.py"
    embedder_file.write_text(embedder_code, encoding="utf-8")

    paper_file = sub / "paper.md"
    paper_file.write_text(paper_text if paper_text is not None else _make_valid_paper(), encoding="utf-8")

    if include_fit_receipt:
        receipt = {
            "fit_dataset_id": "wf12m_5kp",
            "source_dataset_sha256": "7cf14650d8927bcbc619e7857f7beb11e83b984af41e1a94d440c89ba041859a",
            "fit_sample_count": 65536,
            "method": "svd_l2",
            "centered": False,
            "whiten": False,
            "uses_evaluation_data": False,
            "projection_weight_sha256": sha256_file(proj_path),
        }
        if receipt_overrides:
            receipt.update(receipt_overrides)
        (sub / "fit_receipt.json").write_text(json.dumps(receipt, indent=2), encoding="utf-8")

    manifest: dict[str, Any] = {
        "schema_version": "1.0.0",
        "track": track,
        "model_name": "tiny_vit_head1024_svd512",
        "entrypoint": {
            "file": "embedder.py",
            "class_name": "FaceEmbedder",
            "sha256": sha256_file(embedder_file),
        },
        "architecture": {
            "family": "ViT",
            "backbone_summary": "TinyViT 112px p14 + Head-1024 -> SVD512",
            "input_size": 112,
            "patch_size": 14,
            "depth": 1,
            "width": 128,
            "train_embed_dim": 1024,
            "eval_embed_dim": 512,
            "params_millions": 8.5,
        },
        "training": {
            "dataset_id": "wf12m_5kp",
            "epochs": 10.0,
            "effective_batch_size": 16384,
            "optimizer": "Muon+AdamW",
            "loss_summary": "CosFace(s=64,m=0.4)+ImpostorKoLeo",
            "kd_used": False,
            "trajectory_averaging": "tail_swa",
        },
        "inference": {
            "tta_views": 1,
            "batch_independent": True,
            "declared_gflops": 0.05,
        },
        "post_training_projection": {
            "used": True,
            "method": "svd_l2",
            "fit_receipt_file": "fit_receipt.json",
        },
        "lineage": {
            "pretrained_weights_used": False,
            "gateway_job_ids": ["job_001", "job_002"],
            "final_training_job_id": "job_002",
        },
        "artifacts": {
            "paper_file": "paper.md",
            "weights": [
                {
                    "relative_path": "weights/model.pt",
                    "sha256": sha256_file(ckpt_path),
                    "role": "backbone_checkpoint",
                },
                {
                    "relative_path": "weights/svd_512.pt",
                    "sha256": sha256_file(proj_path),
                    "role": "projection_weight",
                },
            ],
        },
    }
    if manifest_overrides:
        for k, v in manifest_overrides.items():
            if isinstance(v, dict) and isinstance(manifest.get(k), dict):
                manifest[k].update(v)
            else:
                manifest[k] = v
    (sub / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    return sub


def _gate_map(report: dict[str, Any]) -> dict[str, dict[str, Any]]:
    return {g["gate_id"]: g for g in report["gates"]}


def test_compliant_strict_submission_passes_all_7_gates(tmp_path: Path) -> None:
    sub = _build_submission(tmp_path, track="strict")
    rep = verify_submission(sub, track="strict")
    assert rep["overall_passed"] is True, json.dumps(rep, indent=2)
    assert rep["status"] == "verified"
    assert rep["gates_passed"] == 7
    g6 = _gate_map(rep)["G6_COMPUTE_ENVELOPE_AND_PROJECTION_PROVENANCE"]
    assert 0.0 < g6["metrics"]["profiled_gflops_b1"] <= 25.700


def test_open_track_kd_passes_open_but_fails_strict(tmp_path: Path) -> None:
    sub_open = _build_submission(
        tmp_path / "open_case",
        track="open",
        manifest_overrides={"training": {"kd_used": True, "epochs": 24.0, "dataset_id": "wf12m_plus_glint360k"}},
    )
    rep_open = verify_submission(sub_open, track="open")
    assert rep_open["overall_passed"] is True, json.dumps(rep_open, indent=2)

    sub_strict = _build_submission(
        tmp_path / "strict_illegal_kd",
        track="strict",
        manifest_overrides={"training": {"kd_used": True, "epochs": 16.0}},
    )
    rep_strict = verify_submission(sub_strict, track="strict")
    assert rep_strict["overall_passed"] is False
    assert _gate_map(rep_strict)["G6_COMPUTE_ENVELOPE_AND_PROJECTION_PROVENANCE"]["passed"] is False


def test_gate1_blocks_network_imports(tmp_path: Path) -> None:
    malicious = "import urllib.request\n" + COMPLIANT_EMBEDDER_CODE
    sub = _build_submission(tmp_path, embedder_code=malicious)
    rep = verify_submission(sub, track="strict")
    assert rep["overall_passed"] is False
    g1 = _gate_map(rep)["G1_MANIFEST_AND_OFFLINE_SANDBOX"]
    assert g1["passed"] is False
    assert any("Forbidden import 'urllib.request'" in e for e in g1["errors"])


def test_gate2_catches_unnormalized_or_nan_embeddings(tmp_path: Path) -> None:
    unnorm_code = COMPLIANT_EMBEDDER_CODE.replace(
        "return F.normalize(y, p=2, dim=1)",
        "return y * 3.5",
    )
    sub = _build_submission(tmp_path, embedder_code=unnorm_code)
    rep = verify_submission(sub, track="strict")
    assert rep["overall_passed"] is False
    assert _gate_map(rep)["G2_SHAPE_DTYPE_FINITE_UNIT_NORM"]["passed"] is False


def test_gate3_catches_transductive_batch_centering_leakage(tmp_path: Path) -> None:
    transductive_code = COMPLIANT_EMBEDDER_CODE.replace(
        "y = h @ self.proj_w.T",
        "y = (h @ self.proj_w.T)\n        if y.shape[0] > 1:\n            y = y - 0.15 * y.mean(dim=0, keepdim=True)",
    )
    sub = _build_submission(tmp_path, embedder_code=transductive_code)
    rep = verify_submission(sub, track="strict")
    assert rep["overall_passed"] is False
    g3 = _gate_map(rep)["G3_BATCH_INDEPENDENCE_AND_PERMUTATION_INVARIANCE"]
    assert g3["passed"] is False
    assert any("Batch dependence detected" in e for e in g3["errors"])


def test_gate4_catches_online_test_bn_buffer_mutation(tmp_path: Path) -> None:
    # Simulates online test-set BN statistics adaptation (E094-bnfix-style online drift)
    mutating_code = COMPLIANT_EMBEDDER_CODE.replace(
        "h = F.normalize(self.model(x).float(), p=2, dim=1)",
        "self.model.bn2.running_mean.mul_(0.99).add_(0.01)\n        h = F.normalize(self.model(x).float(), p=2, dim=1)",
    )
    sub = _build_submission(tmp_path, embedder_code=mutating_code)
    rep = verify_submission(sub, track="strict")
    assert rep["overall_passed"] is False
    g4 = _gate_map(rep)["G4_STATELESSNESS_AND_DETERMINISM"]
    assert g4["passed"] is False
    assert any("mutated" in e for e in g4["errors"])


def test_gate5_catches_collapsed_constant_representation(tmp_path: Path) -> None:
    collapsed_code = COMPLIANT_EMBEDDER_CODE.replace(
        "return F.normalize(y, p=2, dim=1)",
        "c = torch.zeros_like(y); c[:, 0] = 1.0; return c",
    )
    sub = _build_submission(tmp_path, embedder_code=collapsed_code)
    rep = verify_submission(sub, track="strict")
    assert rep["overall_passed"] is False
    assert _gate_map(rep)["G5_NON_COLLAPSE_AND_SPECTRAL_HEALTH"]["passed"] is False


def test_gate6_catches_hidden_horizontal_flip_tta(tmp_path: Path) -> None:
    tta_code = COMPLIANT_EMBEDDER_CODE.replace(
        "h = F.normalize(self.model(x).float(), p=2, dim=1)",
        "h1 = F.normalize(self.model(x).float(), p=2, dim=1)\n"
        "        h2 = F.normalize(self.model(torch.flip(x, dims=[-1])).float(), p=2, dim=1)\n"
        "        h = F.normalize(h1 + h2, p=2, dim=1)",
    )
    sub = _build_submission(tmp_path, embedder_code=tta_code)
    rep = verify_submission(sub, track="strict")
    assert rep["overall_passed"] is False
    g6 = _gate_map(rep)["G6_COMPUTE_ENVELOPE_AND_PROJECTION_PROVENANCE"]
    assert g6["passed"] is False
    assert any("Multi-view TTA detected" in e for e in g6["errors"])


def test_gate6_catches_evaluation_data_projection_leakage(tmp_path: Path) -> None:
    sub = _build_submission(tmp_path, receipt_overrides={"uses_evaluation_data": True})
    rep = verify_submission(sub, track="strict")
    assert rep["overall_passed"] is False
    g6 = _gate_map(rep)["G6_COMPUTE_ENVELOPE_AND_PROJECTION_PROVENANCE"]
    assert g6["passed"] is False
    assert any("uses_evaluation_data" in e for e in g6["errors"])


def test_gate7_catches_pretrained_weights_or_incomplete_paper(tmp_path: Path) -> None:
    sub = _build_submission(
        tmp_path,
        manifest_overrides={"lineage": {"pretrained_weights_used": True}},
        paper_text="# Too short paper without required sections\n",
    )
    rep = verify_submission(sub, track="strict")
    assert rep["overall_passed"] is False
    g7 = _gate_map(rep)["G7_PAPER_AND_LINEAGE_COMPLETENESS"]
    assert g7["passed"] is False
    assert len(g7["errors"]) >= 3


@pytest.mark.parametrize(
    "json_path",
    [
        FACEVITBENCH_ROOT / "contracts" / "submission.schema.json",
        FACEVITBENCH_ROOT / "contracts" / "leaderboard_entry.schema.json",
        FACEVITBENCH_ROOT / "ledger" / "schema.json",
        FACEVITBENCH_ROOT / "ledger" / "ledger.json",
    ],
)
def test_all_json_schemas_and_ledgers_parse_cleanly(json_path: Path) -> None:
    parsed = json.loads(json_path.read_text(encoding="utf-8"))
    assert isinstance(parsed, dict)


def test_entire_facevitbench_tree_passes_public_sanitization() -> None:
    exempt_files = {
        (FACEVITBENCH_ROOT / "ledger" / "build_ledger.py").resolve(),
        (FACEVITBENCH_ROOT / "ledger" / "validate_ledger.py").resolve(),
        (FACEVITBENCH_ROOT / "web" / "build_portal_data.py").resolve(),
        Path(__file__).resolve(),
    }
    checked = 0
    violations: list[str] = []
    for path in sorted(FACEVITBENCH_ROOT.rglob("*")):
        if path.relative_to(FACEVITBENCH_ROOT).parts[0] in {".git", ".pytest_cache"}:
            continue  # Local metadata is not part of the public source tree.
        if not path.is_file() or "__pycache__" in path.parts or path.resolve() in exempt_files:
            continue
        text = path.read_text(encoding="utf-8")
        checked += 1
        for pat, label in SANITATION_PATTERNS:
            for match in re.finditer(pat, text, flags=re.IGNORECASE):
                snippet = text[max(0, match.start() - 25) : min(len(text), match.end() + 25)].replace("\n", " ")
                violations.append(f"{path.relative_to(FACEVITBENCH_ROOT)} matched {label}: ...{snippet}...")
    assert checked >= 8
    assert violations == [], "Public sanitization violations:\n" + "\n".join(violations)
