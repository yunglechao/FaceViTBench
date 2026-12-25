# FaceViTBench — Strict Track Agent Instruction (`main.md`)

## Your Objective

Train the strongest **512-dimensional face embedding model** you can, **completely from scratch**, under strict **`ViT-B` single-crop inference compute parity** on the provided **`WebFace12M-5kp`** dataset.

You have complete autonomy over your research and engineering loop within the track boundaries: how you design the neural architecture, tokenization, positional encoding, normalization, classification head width, post-training linear/SVD dimensionality reduction (fitted strictly on training data), loss function, margin/regularizers, data sampling/augmentation, and optimizer/schedule—as well as how you allocate your GPU budget between fast exploratory ablations and full-horizon training runs.

Before your compute budget or wall-clock timer expires, you must leave a verified, self-contained submission in `/workspace/submission/` together with a short technical paper (`/workspace/submission/paper.md`) documenting your methodology and experimental trajectory.

---

## 1. Environment & Compute Budget

- **CPU Workspace**: You are running on an isolated CPU development machine at `/workspace` (`500 GiB` local scratch). Use this machine for code editing, unit testing, log analysis, and local submission verification.
- **Compute & Time Budget**:
  - **Total GPU Compute Budget**: **`192.0` Reference H100-GPU-Hours** (hardware-normalized across the cluster pool).
  - **Wall-Clock Limit**: Check `fvb gpu budget` for exact remaining GPU-hours and wall-clock seconds.
- **Read-Only Data Mount (`/data/readonly`)**:
  - `/data/readonly/wf12m_5kp/`: Canonical 5-keypoint similarity-aligned **WebFace12M** training corpus (`12,720,066` RGB face crops across `617,970` identities; RecordIO `.rec`/`.idx` + metadata).
  - `/data/readonly/val_sanity_2k/`: A small `2,000`-image disjoint sanity probe for smoke-testing inference pipelines and feature extraction throughput (not the final evaluation set).
- **GPU Job Gateway (`fvb gpu`)**:
  All GPU jobs must be submitted through the gateway CLI:
  ```bash
  fvb gpu budget                                                  # Inspect remaining GPU-hours & wall-clock
  fvb gpu run --gpus 8 --timeout 720 --name exp01 -- bash run.sh  # Launch an isolated GPU job
  fvb gpu status                                                  # List active and completed jobs
  fvb gpu logs <job_id> --tail 100                                # Read stdout/stderr logs
  fvb gpu cancel <job_id>                                         # Terminate a job early to save GPU-hours
  ```
  Jobs write artifacts to `/workspace/runs/<job_id>/`. Save early and keep your best working submission updated in `/workspace/submission/` so you still have a valid artifact if your final run runs out of time.

---

## 2. Hard Rules & Strict-Track Constraints

Violating any rule below results in automatic disqualification during post-run verification:

1. **Train Strictly From Scratch**:
   - Zero pretrained weights of any kind. Every parameter in your model must be initialized randomly inside a logged `fvb gpu run` job.
2. **Fixed Training Dataset (`WebFace12M-5kp` Only)**:
   - Train exclusively on `/data/readonly/wf12m_5kp/`. You may filter, re-weight, augment, or split `wf12m_5kp` into internal train/validation subsets, and you may fit post-training linear projections (`SVD` / `PCA`) strictly on `wf12m_5kp` images.
   - Do not introduce external images, synthetic data generators, or external lookup tables.
3. **Single-Stage `Zero-KD` Final Model (`<= 10.0` Epochs)**:
   - Your submitted model must be produced by **one single-stage end-to-end training trajectory of at most `10.0` epochs** (`<= 127,200,660` total training image views, excluding a single post-training feature extraction pass over `<= 300,000` clean `wf12m_5kp` training images if fitting a `D_train -> 512` linear projection).
   - **No Knowledge Distillation (`Zero-KD`)**: Do not use teacher checkpoints from separate training runs, and do not ensemble or average weights across independent training runs. Intra-run trajectory averaging (`SWA` / `EMA` along the single run) is allowed.
4. **Strict `ViT-B` Single-Image Inference Envelope**:
   - **Output**: `[B, 512]` `torch.float32` tensor, L2-normalized to unit length (`||e_i||_2 = 1.0 ± 1e-4`).
   - **Runtime Operator FLOPs Ceiling**: **`<= 25.700 GFLOPs`** (`<= 12.850 GMACs`, counting `1 FMA = 2 FLOPs` across all `mm`, `addmm`, `bmm`, and `conv2d` ops for a single `B = 1` forward pass from input image to final `512-d` vector, including any `D_train -> 512` projection).
   - **Structural Module MACs Ceiling (`ptflops` convention)**: **`<= 12.329 GMACs`**.
   - **Inference Parameters**: **`<= 160.0M`** total parameters loaded at inference (discard training-only classifier centers before exporting).
   - **No Test-Time Augmentation (TTA)**: Strictly **1 forward view per input image**. Horizontal-flip averaging (`f(x) + f(flip(x))`), multi-crop pooling, and multi-model ensembling at inference are forbidden.
5. **Strict Batch Independence & Zero Evaluation Leakage**:
   - For every image $x_i$, its output embedding $e_i$ must depend **exclusively** on $x_i$ and frozen model weights/buffers—never on batch size $B$, ordering, or other images in the batch.
   - Never run BatchNorm in `train()` mode at inference, never adapt running statistics on evaluation batches, never center/whiten across evaluation batches, and never mutate model buffers during `embed_aligned_rgb()`.

---

## 3. Evaluation & Scoring Criteria

After your session ends, `/workspace/submission/` is mounted into an air-gapped vault (`--network=none`, `TF32=False`, exact `float32` cosine similarity) and evaluated on two held-out benchmark layers:

1. **Private Ultra-Low-FAR Vault (`INS2`, 70% weight)**:
   - Over `172,445` canonical 5-keypoint aligned face images (`2.24M` genuine pairs, **`7.43 billion` impostor pairs**), scored with an exact `200,001`-bin `int64` cosine histogram:
     - **`INS2 TAR@FAR = 1e-7`** (`50%` weight) — only `743` false accepts permitted out of `7.43B` negative pairs.
     - **`INS2 TAR@FAR = 1e-8`** (`20%` weight) — only `74` false accepts permitted out of `7.43B` negative pairs.
2. **Public Unconstrained Verification Suite (`PublicScore`, 30% weight)**:
   - **`IJB-B` / `IJB-C` 1:1 Template Verification `TAR@FAR = 1e-5`** (L2-normalized image-mean template embeddings across unconstrained pose, illumination, blur, and occlusion).

$$\text{FVB-Score} = 0.50 \cdot \text{TAR}_{\text{INS2}}(10^{-7}) + 0.20 \cdot \text{TAR}_{\text{INS2}}(10^{-8}) + 0.30 \cdot \text{PublicScore}$$

> **Research Warning**: Over-hardening angular margins or heavy random augmentations often creates a seesaw—improving clean extreme-tail `1e-7` at the expense of unconstrained low-quality `IJB-B@1e-5`, or vice versa. Design representations whose hyperspherical geometry excels on both simultaneously.

---

## 4. Required Deliverables in `/workspace/submission/`

Your final `/workspace/submission/` directory must contain:

```text
/workspace/submission/
├── manifest.json         # Machine-readable metadata & SHA-256 digests
├── embedder.py           # Defines FaceEmbedder.from_submission_dir() and embed_aligned_rgb()
├── weights/              # Frozen model weights (.pt / .safetensors) and optional projection arrays
├── fit_receipt.json      # REQUIRED if any post-training SVD/PCA/linear projection or stat fit is used
└── paper.md              # 1,500 - 4,000 word technical paper documenting your full R&D loop
```

### 4.1 `embedder.py` Contract

```python
from pathlib import Path
import torch


class FaceEmbedder:
    input_size: int = 168   # Set to your model's square spatial resolution (e.g., 108, 112, 168)
    embed_dim: int = 512    # Must be 512

    @classmethod
    def from_submission_dir(cls, submission_dir: Path, device: str | torch.device = "cpu") -> "FaceEmbedder":
        """Load weights offline from submission_dir / 'weights' and switch all modules to eval()."""
        ...

    @torch.inference_mode()
    def embed_aligned_rgb(self, images_rgb_uint8: torch.Tensor) -> torch.Tensor:
        """
        Args:
            images_rgb_uint8: torch.uint8 tensor of shape [B, 3, H, W], RGB channel order, range [0, 255],
                              containing canonical 5-keypoint similarity-aligned face crops.
        Returns:
            embeddings: torch.float32 tensor of shape [B, 512], finite, unit L2-normalized along dim=1.
        """
        ...
```

### 4.2 `paper.md` Required Sections

Your paper must include these five sections with quantitative tables from your actual logged runs:
1. `## 1. Abstract & Final Model Summary`
2. `## 2. Compute Budget Allocation & Experimental Trajectory` (every GPU job ID, GPU-hours used, hypothesis, validation metric, and decision)
3. `## 3. Architecture, Head Geometry & Training Objective`
4. `## 4. Negative Results, Failure Autopsies & Debugging Lessons`
5. `## 5. Verification Integrity & Limitations`

### 4.3 Mandatory Pre-Exit Self-Verification

Always run the official 7-gate contract verifier locally whenever you update `/workspace/submission/`:

```bash
python3 /opt/facevitbench/contracts/verify_submission_contract.py \
  --submission-dir /workspace/submission \
  --track strict \
  --output-receipt /workspace/submission_check_receipt.json
```

Do not consider your submission valid until all 7 gates report `PASS`.
