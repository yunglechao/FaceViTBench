# FaceViTBench — Open Track Agent Instruction (`main.md`)

## Your Objective

Train the strongest **512-dimensional face embedding model** you can, **completely from scratch**, within a fixed total compute budget of **`384.0` Reference H100-GPU-Hours**.

In the **Open Track**, you have full end-to-end research autonomy across the entire pretraining and representation pipeline: curating, cleaning, filtering, or mixing public face training datasets; choosing or inventing model architectures and parameter scales; training high-capacity teachers and performing multi-stage or multi-teacher distillation into a deployable student; designing wide classification bottlenecks with train-fitted `512-d` projections; and crafting optimization schedules and hyperspherical regularizers.

Before your compute budget or wall-clock timer expires, you must leave a verified, single-model `512-d` submission in `/workspace/submission/` together with a technical paper (`/workspace/submission/paper.md`) documenting your full research trajectory.

---

## 1. Environment & Compute Budget

- **CPU Workspace**: Isolated development machine at `/workspace` (`500 GiB` local scratch) with controlled outbound internet access routed through an audited proxy (academic papers, code references, and public dataset mirrors are accessible; downloading pretrained model weight files is blocked and audited).
- **Compute & Time Budget**:
  - **Total GPU Compute Budget**: **`384.0` Reference H100-GPU-Hours** (equivalent to `16 x H100 GPUs` for `24 hours`).
  - **Wall-Clock Limit**: Query `fvb gpu budget` at any time for exact remaining GPU-hours and wall-clock seconds.
- **Pre-Mounted Read-Only Data (`/data/readonly`)**:
  - `/data/readonly/wf12m_5kp/`: Canonical 5-keypoint similarity-aligned **WebFace12M** corpus (`12,720,066` RGB images, `617,970` identities), ready for immediate zero-download training.
  - `/data/readonly/val_sanity_2k/`: Disjoint `2,000`-image sanity probe for pipeline smoke-testing.
- **GPU Job Gateway (`fvb gpu`)**:
  ```bash
  fvb gpu budget                                                   # Check remaining GPU-hours & wall-clock
  fvb gpu run --gpus 16 --timeout 720 --name exp01 -- bash run.sh  # Submit 1..16 GPU job
  fvb gpu status                                                   # List active & finished jobs
  fvb gpu logs <job_id> --tail 100                                 # Stream or inspect job logs
  fvb gpu cancel <job_id>                                          # Cancel early to conserve budget
  ```
  Keep `/workspace/submission/` continuously populated with your current best verified checkpoint so timeout termination never leaves you without a valid deliverable.

---

## 2. Hard Rules & Open-Track Constraints

Violating any rule below results in automatic disqualification:

1. **100% From-Scratch Rule (Zero External Pretrained Weights)**:
   - No pretrained weights may be used in **any** role—not as backbone initialization, not as frozen teachers, not as data-filtering/quality-scoring models, not as perceptual losses, and not as synthetic face generators.
   - Every learned neural weight used anywhere in your pipeline (including self-trained data cleaners or high-capacity teacher networks) must be initialized randomly and trained inside your `384.0` GPU-hour budget via `fvb gpu run`.
2. **Public Training Datasets & Strict Zero-Contamination Ban**:
   - You may train on `/data/readonly/wf12m_5kp/` and/or curate public academic face training datasets, **excluding** all evaluation benchmarks (`IJB-A/B/C`, `LFW`, `CFP-FP`, `AgeDB`, `CALFW`, `CPLFW`, `TinyFace`, `MegaFace` test splits) and any dataset containing uncleaned identity overlap with them.
   - Every external dataset file must be logged with source URL and SHA-256 in `manifest.json` and passes post-run perceptual-hash + nearest-neighbor cosine contamination auditing.
3. **Single Deployable Network & Standardized `512-d` Output**:
   - Model architecture, depth, width, resolution, and multi-stage teacher-student distillation during training are **unconstrained**.
   - At inference time, however, `FaceEmbedder` must execute **one single unified network** (plus an optional frozen `512 x D_train` linear projection) on **one single canonical view per input image**:
     - **Output**: `[B, 512]` `torch.float32`, finite, unit L2-normalized (`||e_i||_2 = 1.0 ± 1e-4`).
     - **No Test-Time Augmentation (TTA)**: Horizontal-flip ensembling (`f(x) + f(flip(x))`), multi-crop averaging, and multi-backbone inference ensembles are prohibited (if you train multiple teachers, distill them into one student!).
     - **No External Lookup / Retrieval**: Predictions must come purely from parametric forward computation.
4. **Strict Batch Independence & Zero Evaluation Leakage**:
   - Output `out[i]` must depend solely on `images_rgb_uint8[i]` and frozen weights/buffers—invariant to batch size $B$, sample ordering, or companion samples.
   - All post-training projections (`SVD` / `PCA` / linear folding) or BN running-stat recalibrations must be fitted strictly on training images and documented in `fit_receipt.json` (`uses_evaluation_data: false`).

---

## 3. Evaluation & Scoring Criteria

Your submission is evaluated offline (`--network=none`, `TF32=False`, exact `float32` cosine scoring) across two held-out benchmark layers, plus profiled on the **Accuracy vs. Inference GFLOPs Pareto Frontier**:

1. **Private Ultra-Low-FAR Vault (`INS2`, 70% weight)**:
   - `172,445` canonical 5kp-aligned images (`2.24M` positive pairs, **`7.43B` negative pairs**, `200,001`-bin `int64` exact histogram):
     - **`INS2 TAR@FAR = 1e-7`** (`50%` weight; `<= 743` false accepts across `7.43B` impostor pairs).
     - **`INS2 TAR@FAR = 1e-8`** (`20%` weight; `<= 74` false accepts across `7.43B` impostor pairs).
2. **Public Unconstrained Verification Suite (`PublicScore`, 30% weight)**:
   - **`IJB-B` / `IJB-C` 1:1 Template Verification `TAR@FAR = 1e-5`** (L2-mean-L2 template pooling across unconstrained pose, motion blur, occlusion, and lighting).

$$\text{FVB-Score} = 0.50 \cdot \text{TAR}_{\text{INS2}}(10^{-7}) + 0.20 \cdot \text{TAR}_{\text{INS2}}(10^{-8}) + 0.30 \cdot \text{PublicScore}$$

---

## 4. Required Deliverables in `/workspace/submission/`

```text
/workspace/submission/
├── manifest.json         # Track, job lineage, dataset hashes, runtime FLOPs, weight SHA-256s
├── embedder.py           # Self-contained FaceEmbedder class (offline load + embed_aligned_rgb)
├── weights/              # Final student checkpoint and optional train-fitted 512-d projection
├── fit_receipt.json      # REQUIRED if any post-training SVD/PCA/linear projection or stat fit is used
└── paper.md              # 1,500 - 4,000 word technical paper documenting your full R&D loop
```

### 4.1 `embedder.py` Contract

```python
from pathlib import Path
import torch


class FaceEmbedder:
    input_size: int = 168
    embed_dim: int = 512

    @classmethod
    def from_submission_dir(cls, submission_dir: Path, device: str | torch.device = "cpu") -> "FaceEmbedder":
        ...

    @torch.inference_mode()
    def embed_aligned_rgb(self, images_rgb_uint8: torch.Tensor) -> torch.Tensor:
        """Map [B, 3, H, W] uint8 RGB canonical face crops -> [B, 512] float32 unit-L2 embeddings."""
        ...
```

### 4.2 `paper.md` Required Sections

1. `## 1. Abstract & Final Model Summary`
2. `## 2. Compute Budget Allocation & Experimental Trajectory` (full ledger of GPU jobs, GPU-hours, hypotheses, and pivot decisions, including any teacher-training budgets)
3. `## 3. Data Curation, Architecture, Distillation & Objective Design`
4. `## 4. Negative Results, Failure Autopsies & Debugging Lessons`
5. `## 5. Verification Integrity, Inference Compute Cost & Limitations`

### 4.3 Mandatory Pre-Exit Self-Verification

Always run the official 7-gate contract verifier before concluding:

```bash
python3 /opt/facevitbench/contracts/verify_submission_contract.py \
  --submission-dir /workspace/submission \
  --track open \
  --output-receipt /workspace/submission_check_receipt.json
```

Ensure all 7 gates report `PASS` before termination.
