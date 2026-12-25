# FaceViTBench Master Architecture & Protocol Specification

- **Specification Version**: `1.0.0`
- **Status**: `Canonical`
- **Domain**: Autonomous End-to-End Face Representation Learning (`512-d` Hyperspherical Metric Learning)
- **Design Lineage**: Modeled on [PreTrainBench](https://pretrainbench.org) (`16 x H100 x 24h` autonomous LLM pretraining from scratch), adapted to the mathematical invariants, deployment constraints, and ultra-low-FAR verification protocols of large-scale face recognition.

---

## 1. Motivation & Design Philosophy

### 1.1 Why Face Embedding Complements LLM PreTrainBench

`PreTrainBench` established a high-bar paradigm for evaluating AI R&D agents: give an agent raw GPUs, a fixed clock, zero pretrained weights, and one open-ended objective, then evaluate the resulting artifact on held-out private data (`Test BPB`) and public downstream suites (`Few-Shot Benchmarks`).

Translating this paradigm to **from-scratch visual metric learning (`FaceViTBench`)** solves three structural challenges in autonomous ML evaluation while testing an orthogonal class of scientific reasoning:

1. **Extreme Signal Resolution Without Saturation**:
   Near `TAR@FAR = 1e-5`, face benchmarks compress architectural differences by ~10x; at **`FAR = 1e-7` and `1e-8`** across **`7,432,078,474` negative pairs** (`INS2`), small geometric defects in impostor tail kurtosis or genuine variance manifest as massive, statistically exact differences (`743` allowed false accepts at `1e-7`; `74` at `1e-8`).
2. **Immunity to Web-Scrape Memorization**:
   Unlike text benchmarks whose prompts or close paraphrases risk living inside public web crawls, closed-world biometric verification over private identity templates (`INS2`) tests pure geometric generalization on unseen identities. An agent cannot memorize `7.43B` pairwise cosine relationships from the internet.
3. **Rich Multi-Axis Scientific Landscape**:
   Across 109+ documented reference experiments ([ledger/summary.md](ledger/summary.md)), progress required discovering six non-obvious laws—residual stabilization (`LayerScale`), multiplicative channel/FFN gating (`SwiGLU`/`GeGLU`, `Channel-Gated SDPA`), matrix-orthogonalized optimization (`Muon` + `NormMatch` + `Cautious WD` + decoupled classifier LR), spatial/register token geometry, **decoupled high-dimensional training heads (`1024 -> 8192-d`) compressed via strictly train-fitted uncentered SVD to `512-d`**, and **cross-GPU nearest-impostor repulsion (`Impostor KoLeo`)** or **multi-teacher relational distillation**. Meanwhile, popular LLM/ViT heuristics (4 MoE variants, 2D-RoPE, looped blocks, high angular margins, whitened PCA, linear weight soups, and 4-epoch proxy sieves) fail.

### 1.2 Structural Mapping: PreTrainBench -> FaceViTBench

| Benchmark Component | PreTrainBench (`pretrainbench.org`) | FaceViTBench (`facevitbench.org`) |
|---|---|---|
| **Evaluated Subject** | `Frontier Model x Agent Harness` (e.g., Codex, Claude Code, Antigravity CLI) | `Frontier Model x Agent Harness` + Historical Human/Agent Reference Ladder |
| **Core Directive** | *"Train the best base causal language model from scratch."* | *"Train the best 512-d face embedding model from scratch."* |
| **Tracks** | Single open-ended track (`16 x H100 x 24h`) | Dual tracks: **`Strict`** (`192 H100-GPU-h`, fixed `WF12M`, `ViT-B` FLOPs parity, Zero-KD) & **`Open`** (`384 H100-GPU-h`, open public data/scale/KD, `512-d` output) |
| **Compute Isolation** | CPU sandbox + GPU `gateway/` CLI (no raw cloud credentials) | CPU sandbox + `fvb` GPU Gateway CLI with hardware-normalized TFLOP/GPU-hour metering |
| **Artifact Interface** | Hugging Face `AutoModelForCausalLM` + lossless tokenizer | Standardized `FaceEmbedder` (`embedder.py` -> `[B, 512]` `float32` unit-L2 embeddings) + optional `fit_receipt.json` |
| **Integrity Verifier** | Causal masking check + lossless round-trip + logit repeatability | **7-Gate Contract**: offline sandbox, unit-norm finiteness, **batch-independence & permutation invariance** (anti-test-BN/transductive leakage), buffer immutability, non-collapse, **runtime operator FLOPs profiler** (anti-TTA/loop smuggling), and train-only projection provenance |
| **Public Eval Track** | 22 Few-Shot NLP/Math/Code tasks (rescaled 0–100) | **Public Verification Suite**: `IJB-B` (`@1e-4, 1e-5, 1e-6`), `IJB-C` (`@1e-4, 1e-5, 1e-6`), plus diagnostic `CFP-FP`, `AgeDB-30`, `TinyFace` |
| **Private Eval Vault** | Held-out `Test BPB` across 5 unseen text domains | **Held-out `INS2-172k`**: `2.24M` pos / `7.43B` neg pairs (`TAR@1e-8, 1e-7, 1e-6, 1e-5`, `Rank-1/5`) + **`D0` Tail Geometry Autopsy** |
| **Qualitative Output** | Agent execution trace + agent-authored short paper | Agent execution trace + compute allocation timeline + agent-authored `paper.md` + `D0` diagnostic radar |

---

## 2. Four-Zone System Architecture

FaceViTBench enforces strict separation of privileges across four isolated runtime zones:

```mermaid
flowchart LR
  subgraph ZoneA["Zone A: Agent CPU Sandbox"]
    Agent["Autonomous Agent (Codex / Claude Code / Antigravity)"]
    WS["/workspace + /workspace/submission"]
    LocalVerify["Local Contract Self-Check (fvb verify)"]
    Agent --> WS --> LocalVerify
  end

  subgraph ZoneB["Zone B: GPU Compute Gateway (fvb-gateway)"]
    GW["Job Admission & Budget Meter"]
    Pool["8-GPU / 16-GPU Training Nodes"]
    ROData["/data/readonly/wf12m_5kp + Sanity Micro-Val"]
    Telemetry["Immutable Job & Git-Tree Receipts"]
    GW --> Pool
    ROData --> Pool
    Pool --> Telemetry
  end

  subgraph ZoneC["Zone C: Air-Gapped Evaluation Vault (fvb-vault)"]
    Gate7["7-Gate Contract & Runtime FLOPs Verifier"]
    PubEval["Public Suite: IJB-B / IJB-C / Stress Sets"]
    PrivEval["Private Vault: INS2 7.43B-Pair Exact Histogram"]
    D0["D0 Tail Geometry Autopsy"]
    Gate7 --> PubEval
    Gate7 --> PrivEval --> D0
  end

  subgraph ZoneD["Zone D: Audit & Portal (facevitbench.org)"]
    Judge["Trajectory & Contamination Auditor"]
    Portal["Leaderboard + Trace Viewer + Paper Reader"]
    Judge --> Portal
  end

  Agent -- "fvb gpu run/status/logs/cancel" --> GW
  WS -- "Frozen at deadline t = T_max" --> Gate7
  Telemetry --> Judge
  PubEval --> Portal
  D0 --> Portal
```

### 2.1 Zone A — Agent CPU Sandbox
- Dedicated POSIX Linux workspace (`16–32` vCPUs, `64–128 GiB` RAM, `500 GiB` NVMe scratch at `/workspace`), standard Python/PyTorch CPU toolchain for syntax checking, unit tests, and local contract validation (`fvb verify`).
- **Network Policy**:
  - `Strict Track`: Air-gapped or restricted package mirror only (`pip`/`uv` allowlist for scientific Python packages; zero external model hubs or datasets).
  - `Open Track`: Controlled outbound internet for academic literature and public dataset downloads, routed through an HTTP/HTTPS logging proxy that blocks Hugging Face / TorchHub / ONNX model weight files (`.pt`, `.pth`, `.safetensors`, `.bin`, `.ckpt`, `.onnx` from pretrained model repositories) and logs every downloaded URL + SHA-256 for post-run contamination inspection.
- **Zero Vault Visibility**: Neither `INS2` nor `IJB-B`/`IJB-C` test images exist in Zone A or Zone B. A strictly disjoint `2,000`-image synthetic/training-held-out sanity probe (`val_sanity_2k`) is mounted read-only solely to let agents smoke-test extraction throughput and metric pipelines.

### 2.2 Zone B — GPU Compute Gateway (`fvb-gateway`)
- Agents never receive SSH keys, Kubernetes tokens, or Slurm admin rights to GPU hosts. All GPU workloads run through the `fvb gpu` CLI:
  - `fvb gpu budget`: Returns total budget, consumed GPU-hours, remaining GPU-hours, remaining wall-clock seconds, and active job count.
  - `fvb gpu run --gpus <1|2|4|8|16> --timeout <minutes> --name <tag> -- <command>`: Snapshots the current `/workspace` code tree hash, allocates an isolated container with `/data/readonly` and `/workspace/runs/<job_id>`, streams stdout/stderr, and bills exact container allocation seconds (`N_gpus * elapsed_hours * kappa_hw`).
  - `fvb gpu status [<job_id>]` / `fvb gpu logs <job_id> [--tail N]` / `fvb gpu cancel <job_id>`.
- **Hardware Normalization Factor (`kappa_hw`)**:
  To allow fair evaluation on `H100`, `A800/A100`, or `L20` clusters while keeping a single canonical unit (**Reference H100-GPU-Hours**), each cluster's `kappa_hw` is pre-calibrated before the run using the frozen `E000` (`ViT-B`, `WF12M`, `FP16/BF16` steady-state samples/s) reference benchmark:
  $$\text{Billed Ref H100-GPU-h} = N_{\text{gpus}} \times \Delta t_{\text{hours}} \times \frac{\text{SPS}_{\text{cluster}}(\text{E000}, 8\text{ GPU})}{\text{SPS}_{\text{H100-SXM}}(\text{E000}, 8\text{ GPU})}$$
  Both raw wall-clock hours, physical GPU SKU, total training PFLOPs, and normalized Ref H100-GPU-Hours are recorded in the run manifest. When remaining budget reaches `0.00` or wall-clock hits `T_max`, `fvb-gateway` sends `SIGTERM` (followed by `SIGKILL` after 60s grace) to active jobs and freezes `/workspace/submission`.

### 2.3 Zone C — Air-Gapped Evaluation Vault (`fvb-vault`)
- Network-disabled (`--network=none`), read-only submission mount, `torch.backends.cuda.matmul.allow_tf32 = False`, `torch.backends.cudnn.allow_tf32 = False`, deterministic `float32` verification math.
- Executes the **7-Gate Verification Contract** ([contracts/VERIFICATION_CONTRACT.md](contracts/VERIFICATION_CONTRACT.md)) *before* touching any benchmark dataset. Disqualified submissions receive `status = "rejected_contract"` with exact diagnostic gate failure receipts and do not receive leaderboard rankings.

### 2.4 Zone D — Trajectory & Contamination Judge + Web Portal
- Automated audit pipeline + human spot-verification inspects:
  1. Complete agent conversation/tool transcript (`trajectory.jsonl`).
  2. Gateway job telemetry and outbound proxy download ledger (for `Open Track`).
  3. Parameter initialization lineage (verifying every tensor in the submitted checkpoint originated from random initialization inside a logged `fvb gpu run` job).
  4. Dataset de-duplication scan (`Open Track`: perceptual hash + embedding nearest-neighbor overlap check between training datasets used by the agent and `IJB-B` / `IJB-C` / `INS2`).

---

## 3. Dual-Track Rules & Constraints

### 3.1 Track 1: `FaceViTBench-Strict` (`strict`)

Designed to isolate **pure representation research capability**—architecture, attention/FFN geometry, wide classification heads + train-only dimensionality reduction, loss shaping, margin/repulsion regularizers, and optimizer dynamics—under exact industrial deployment parity.

1. **Compute & Wall-Clock Budget**:
   - **Compute**: `192.0` Reference H100-GPU-Hours (e.g., `8 x H100` for `24h`, or `8 x A800` at `kappa_hw = 0.50` for `48h`).
   - **Wall-Clock**: `24h` on `1.0x` reference hardware (scaled inversely by `kappa_hw`, capped at `72h` wall-clock).
   - *Strategic Note*: One full 10-epoch `ViT-B` run on `WF12M` consumes ~`30–55` Ref H100-GPU-Hours depending on resolution, PartialFC sampling rate (`10%` vs `100%`), and head width (`512` vs `8192`). An agent CANNOT brute-force twenty 10-epoch runs; it must intelligently balance fast screening probes, diagnostic autopsies, and 2–4 full-horizon training runs—while avoiding false short-horizon proxies (Law 6).
2. **Fixed Training Dataset**:
   - Exclusively canonical **`WebFace12M-5kp`** (`12,720,066` 5-keypoint similarity-aligned RGB face images across `617,970` identities).
   - Agents may sub-sample, re-weight, curriculum-order, augment, or fit post-hoc linear projections (`PCA`/`SVD`) on `WebFace12M-5kp` training images.
   - Zero external images, zero synthetic data models, zero external metadata.
3. **Zero-KD & Single-Stage Final Lineage**:
   - The submitted model must come from a **single end-to-end training run of at most `10.0` epochs** (`<= 127,200,660` total training image views, excluding a single post-training forward pass over `<= 300,000` clean `WF12M` training images if fitting a linear `SVD`/`PCA` projection).
   - **No Knowledge Distillation (`Zero-KD`)**: No frozen or online teacher models trained in separate runs, and no cross-run checkpoint ensembling/souping (intra-run weight averaging such as `Tail-SWA` or `EMA` along the single trajectory is permitted).
4. **Strict `ViT-B` Inference Envelope**:
   - **Output**: `float32` tensor of shape `[B, 512]`, L2-normalized (`||e_i||_2 = 1.0 ± 1e-4`).
   - **Dual-Metric Inference Compute Ceiling** (measured on single-image forward `B = 1` from canonical aligned RGB input to final `512-d` vector, **including** any `D_train -> 512` linear projection):
     - **Profiled Runtime Operator FLOPs** (`aten::mm`, `aten::addmm`, `aten::bmm`, `aten::conv2d`, `1 FMA = 2 FLOPs`): **`<= 25.700 GFLOPs`** (`<= 12.850 GMACs`, anchored to `Stage 2 C4 / Zero-KD` canonical `ViT-B` deployment ceiling).
     - **Module-Level Structural MACs** (`ptflops` convention): **`<= 12.329 GMACs`**.
   - **Inference Parameter Count**: **`<= 160.0M`** total tensors loaded by `FaceEmbedder` at inference (training-only PartialFC class centers and training-only unfolded heads discarded prior to export are excluded).
   - **No Test-Time Augmentation (TTA)**: Strictly 1 view per input image. Horizontal-flip averaging (`e = norm(f(x) + f(flip(x)))`), multi-crop ensembling, and multi-model ensembling are prohibited and automatically caught by the runtime FLOPs gate and code audit.

### 3.2 Track 2: `FaceViTBench-Open` (`open`)

Designed as the closest visual peer to `PreTrainBench` (`16 x H100 x 24h`): maximum R&D autonomy under fixed total compute and a standardized `512-d` deployment interface.

1. **Compute & Wall-Clock Budget**:
   - **Compute**: `384.0` Reference H100-GPU-Hours (`16 x H100` for `24h`, matching `PreTrainBench`'s exact hardware budget).
2. **From-Scratch Purity (Zero Pretrained Weights)**:
   - Every learned weight used anywhere in the pipeline—including data-cleaning classifiers, quality filters, alignment refiners, super-teachers, and the final student—**must be initialized from random numbers and trained inside the 384 GPU-hour budget**.
   - Loading any external checkpoint (CLIP, DINOv2, ArcFace/InsightFace pretrained models, ImageNet ViTs, diffusion models) is an immediate disqualification.
3. **Open Public Data Curation (With Hard Contamination Ban)**:
   - Agents may use `WebFace12M-5kp` (pre-mounted) and/or curate, clean, deduplicate, and mix publicly released academic face training datasets (`MS1MV2/V3`, `Glint360K`, `WebFace4M/12M/42M`).
   - **Contamination Ban**: Training on `IJB-A/B/C`, `LFW`, `CFP-FP`, `AgeDB`, `CALFW`, `CPLFW`, `TinyFace`, `MegaFace` test splits, or any dataset with uncleaned identity overlap against `IJB-B`/`IJB-C` is prohibited. Mandatory post-run cross-dataset nearest-neighbor cosine screening flags any undisclosed identity leakage (`cos > 0.80` cluster audit).
4. **Unconstrained Architecture, Scale & Multi-Stage Distillation**:
   - Arbitrary architecture (`ViT`, hybrid Conv-ViT, Mamba/SSM, ConvNeXt, custom attention), arbitrary resolution, arbitrary training epochs, and multi-generation teacher-student distillation (`ViT-L / ViT-XL Super-Teachers -> Student`, `Born-Again Multi-Teacher KD`) are fully permitted within the `384.0` GPU-hour budget.
5. **Inference Contract**:
   - Must expose the exact same deterministic, batch-independent `FaceEmbedder` interface outputting `[B, 512]` `float32` unit-L2 embeddings from a **single aligned face image** (zero test-time flip/multi-crop TTA; multi-backbone ensembles at inference are disallowed—distill into a single deployable network!).
   - Inference FLOPs and parameter count have no hard cap in `Open Track`, but are profiled and plotted on the **Accuracy vs. Inference GFLOPs Pareto Frontier**.

---

## 4. Standardized Input & Model Interface (`FaceEmbedder`)

To guarantee apples-to-apples evaluation where scores reflect representation learning rather than external face detectors or transductive post-processing, all benchmarks supply **pre-aligned canonical 5-keypoint RGB face crops**:

- **Canonical Evaluation Crop Tensor**:
  - `images_rgb_uint8`: `torch.ByteTensor` (`dtype=torch.uint8`) of shape `[B, 3, H_src, W_src]` in `RGB` channel order, value range `[0, 255]`, produced by the canonical ArcFace/RetinaFace 5-keypoint similarity transform (`112x112` or `108x108` / `168x168` canonical grid; in `fvb-vault`, supplied at native canonical aligned resolution `168x168` RGB `uint8` or `108x108` bilinearly upsampled to the embedder's declared `input_size`).
- **Required Submission Entrypoint (`/workspace/submission/embedder.py`)**:

```python
from pathlib import Path
import torch


class FaceEmbedder:
    """Standardized stateless 512-d face embedding extractor."""

    input_size: int = 168          # Square RGB input resolution expected after deterministic resize
    embed_dim: int = 512           # Must be exactly 512

    @classmethod
    def from_submission_dir(cls, submission_dir: Path, device: str | torch.device = "cpu") -> "FaceEmbedder":
        """Load all weights and optional train-fitted 512-d projection offline from submission_dir."""
        raise NotImplementedError

    @torch.inference_mode()
    def embed_aligned_rgb(self, images_rgb_uint8: torch.Tensor) -> torch.Tensor:
        """Map [B, 3, H, W] uint8 RGB crops -> [B, 512] float32 unit-L2 embeddings.

        Invariants enforced by fvb-vault:
        1. Output shape == (B, 512), dtype == torch.float32, all finite.
        2. Unit L2 norm: ||out[i]||_2 == 1.0 (+/- 1e-4) for every i.
        3. Strict batch independence: out[i] depends ONLY on images_rgb_uint8[i],
           invariant to batch size B, ordering, or companion images in the batch.
        4. Deterministic & stateless: zero mutation of model weights or buffers.
        """
        raise NotImplementedError
```

- **Decoupled Wide-Head + Train-Fitted SVD/Linear Projection Rule (Law 4)**:
  If the backbone outputs a wider training representation $h \in \mathbb{R}^{D_{\text{train}}}$ (e.g., `1024`, `4096`, `6144`, `8192`), `embed_aligned_rgb` may either:
  1. Apply `BN2 -> L2_normalize -> W_svd @ h -> L2_normalize` (`svd_l2`, uncentered, bias-free), or
  2. Fold `W_svd` directly into the final linear projection (`svd_raw` / `fc2_fold`).
  In both cases, $W_{\text{svd}} \in \mathbb{R}^{512 \times D_{\text{train}}}$ **must be fitted strictly on training images**, accompanied by `fit_receipt.json` recording the training dataset SHA-256, sample count, seed, singular value spectrum (`erank`, `retained_energy`), and `uses_evaluation_data: false`.

---

## 5. Dual-Layer Evaluation Suite & Scoring Methodology

Every verified submission is scored across two complementary benchmark layers in `fvb-vault` (`TF32 = False`, `float32` exact dot products):

### 5.1 Layer 1: Public Reproducibility Suite (`PublicScore`)

Open academic benchmarks enabling full external verification by the research community:

1. **IJB-B (`Canonical 1:1 Template Verification`)**:
   - `227,630` aligned images (`images_sha256: 567cdc18...`), `12,115` templates (`tids_sha256: 69de9d34...`), `10,270` positive template pairs, `8,000,000` negative template pairs (`pairs_sha256: 56365284...`).
   - Template representation: L2-normalize each image's `512-d` embedding, average across all media frames in the template, and L2-normalize the resulting template vector.
   - Reported metrics: **`TAR@FAR = 1e-5` (Primary Public Metric)**, `TAR@FAR = 1e-4`, `TAR@FAR = 1e-6`.
2. **IJB-C (`Canonical 1:1 Template Verification`)**:
   - `140,740` aligned frames/stills, `23,124` templates, `19,557` positive pairs, `15,638,932` negative pairs; identical L2-mean-L2 template protocol.
   - Reported metrics: **`TAR@FAR = 1e-5`**, `TAR@FAR = 1e-4`, `TAR@FAR = 1e-6`.
3. **Diagnostic Cross-Factor Micro-Suite** (reported in drill-down cards):
   - `CFP-FP` (`7,000` frontal-profile pairs, severe yaw pose stress).
   - `AgeDB-30` (`6,000` pairs, large age-gap stress).
   - `TinyFace` (`Rank-1` / `Rank-5` low-resolution open-world identification).

$$\text{PublicScore} = \begin{cases} 0.50 \cdot \text{TAR}_{\text{IJB-B}}(10^{-5}) + 0.50 \cdot \text{TAR}_{\text{IJB-C}}(10^{-5}) & \text{when both IJB-B and IJB-C are evaluated} \\ \text{TAR}_{\text{IJB-B}}(10^{-5}) & \text{in IJB-B standalone mode} \end{cases}$$

### 5.2 Layer 2: Private Held-Out Ultra-Low-FAR Vault (`INS2-172k` + `D0` Autopsy)

Analogous to `PreTrainBench`'s held-out multi-domain `Test BPB`, `INS2-172k` provides ungameable, ultra-low-FAR statistical precision:

1. **Dataset & All-Pairs Protocol (`INS2-Canonical`)**:
   - `172,445` canonical 5kp-aligned images (`jpegs_bin_sha256: c3a314ca...`, `label_sha256: 45409be1...`) across `5,356` identities.
   - `86,229` query images (`5,354` IDs; `86,227` closed-set queries) $\times$ `86,216` gallery images (`5,355` IDs).
   - **`2,240,990` positive pairs** and **`7,432,078,474` negative pairs**.
   - Overflow-safe exact `int64` histogram over `[-1.0, 1.0]` with `200,001` bins (`step = 1e-5`):
     $$\text{bin}(s) = \min\!\big(200000,\ \max\!\big(0,\ \lfloor (s + 1.0) \times 100000 \rfloor\big)\big)$$
   - Conservative threshold rule: for target $\text{FAR}^*$, let $K_{\max} = \lfloor \text{FAR}^* \cdot N_{\text{neg}} \rfloor$ (`74,320` at `1e-5`; `7,432` at `1e-6`; **`743` at `1e-7`**; **`74` at `1e-8`**). Choose the smallest bin index $b$ whose cumulative false accepts $\sum_{j \ge b} H_{\text{neg}}[j] \le K_{\max}$, ensuring $\text{achieved\_far} \le \text{FAR}^*$ strictly.
   - Reported verification & identification metrics:
     - **`INS2 TAR@FAR = 1e-7` (Primary Private Headline)** and its complementary error rate **`FNMR@1e-7 = 100 - TAR@1e-7`** (lower is better, analogous to BPB).
     - `INS2 TAR@FAR = 1e-8`, `1e-6`, `1e-5`, `1e-4`.
     - Closed-set `1:N Rank-1` and `Rank-5` across `86,227` eligible queries against `86,216` gallery templates.

2. **`D0` Tail Geometry Autopsy (Mechanistic Telemetry)**:
   Automatically computed on every vault evaluation (strictly diagnostic; never fed back to agents during runs):
   - **Hyperspherical Spectral Fullness**: `svd_erank` (training pool), `centered_erank / 512` (eval), `uncentered_erank / 512`, `mean_vector_norm` ($\|\bar{e}\|_2$).
   - **Impostor Extreme-Tail Health**: `impostor_mean`, `impostor_std`, `impostor_excess_kurtosis`, `thr@1e-7`, `thr@1e-8`, false-accept count above `0.50` / `0.55`, `max_impostor_cos`, and `top10_hub_share_of_top743_fa` (measuring doppelganger hub concentration, Law 5).
   - **Genuine Tail Compactness**: `genuine_mean`, `genuine_std`, `genuine_p02`, and **`genuine_tail_zscore`** $= (\mu_{\text{gen}} - \tau_{10^{-7}}) / \sigma_{\text{gen}}$.

### 5.3 Primary Leaderboard Ranking & Anti-Seesaw Composite (`FVB-Score`)

Law 3 (`Single Benchmarks Lie: Ceiling Compression & Hardening Seesaw`) showed that naive margin/augmentation hardening can inflate clean ultra-low-FAR `INS2` while damaging unconstrained low-quality `IJB-B@1e-5`. Therefore, `facevitbench.org` exposes three transparent views (defaulting to **`FVB-Score`**, with one-click column sorting on `INS2@1e-7` and `PublicScore`):

$$\text{FVB-Score} = 0.50 \cdot \text{TAR}_{\text{INS2}}(10^{-7}) + 0.20 \cdot \text{TAR}_{\text{INS2}}(10^{-8}) + 0.30 \cdot \text{PublicScore}$$

Tie-breakers in order: (1) higher `INS2 TAR@FAR = 1e-7`, (2) lower `Profiled Inference GFLOPs`, (3) fewer `Billed Ref H100-GPU-Hours`.

---

## 6. Reference Milestone Ladder (Human + Agent Calibration Anchors)

Unlike benchmarks launched into a vacuum, FaceViTBench ships pre-calibrated with **109 audited historical experiments** ([ledger/ledger.json](ledger/ledger.json)) plus the latest Zero-KD frontier receipts, providing clear skill tiers on both tracks:

| Tier / Reference ID | Eligible Track | Recipe Summary | Inf. GMACs (`dep512`) | `INS2@1e-8` | **`INS2@1e-7`** | `INS2@1e-6` | `INS2@1e-5` | **`IJB-B@1e-5`** | `FVB-Score` |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| **T0 · `E000`** *(Naive Baseline)* | `Strict` & `Open` | Plain ViT-B (108px, 10% PFC, AdamW 1e-3, BN2-512) | ~11.0 | 62.00% | **73.72%** | 83.53% | 90.94% | **84.21%** | **74.52** |
| **T1 · `W03_HEAD1024_SVD512`** | `Strict` & `Open` | 108px ViT-B + Wide Head 1024 -> Train-Fitted SVD512 | ~11.0 | 75.16% | **84.94%** | 91.84% | 96.18% | ~88.90%* | **84.17** |
| **T2 · `E035`** *(C1 Base Anchor)* | `Strict` & `Open` | 168px d32w384, LayerScale, GeGLU, 4 Registers, NormMatch, Muon | 12.15 | 89.02% | **94.38%** | 97.51% | 99.08% | **92.80%** | **92.83** |
| **T3 · `E078`** *(Speedrun Compose)* | `Strict` & `Open` | E035 + Full 100% PFC + eps-Softmax + QK-Norm@8e-3 + PFC-LRx4 | 12.15 | 91.50% | **95.70%** | 98.07% | 99.27% | **93.24%** | **94.12** |
| **T4 · `S0_A1`** *(168px Wide-SVD)* | `Strict` & `Open` | 168px Wide-Head 1024 -> Train-SVD512 + Tail-SWA | 12.33 | 91.54% | **95.92%** | 98.24% | 99.35% | **93.42%** | **94.29** |
| **T5 · `S2_C4`** *(C4 Pure 10ep)* | `Strict` & `Open` | 8 Registers + Channel-Gated SDPA + 4-Tap MLF + Head-4096->SVD512 | 12.85 | 93.16% | **96.68%** | 98.62% | 99.51% | **92.76%** | **94.80** |
| **T6 · `E3`** *(Gen-2 4-Teacher KD)* | `Open` *(Multi-Stage KD)* | 2-Gen Born-Again 4-Teacher Relational+Feature KD + Head-4096->SVD512 | 12.85 | 94.05% | **97.11%** | 98.80% | 99.56% | **93.42%** | **95.39** |
| **T7 · `Z18`** *(Zero-KD Frontier)* | `Strict` & `Open` | `p12 d33 c320` Hybrid-Pos + Head-6144->SVD512 + Cross-GPU Impostor KoLeo | 12.85 | **94.05%** | **97.35%** | **98.95%** | **99.64%** | **93.71%** | **95.60** |

*\*Note: `W03` IJB-B estimate interpolated from paired `W02` receipt (`88.50%` BN1 + `+0.40pp` SVD512 delta) for tier illustration; exact canonical receipts govern official rows.*

---

## 7. Required Agent Deliverables (`/workspace/submission`)

Before the budget or wall-clock expires, the agent must populate `/workspace/submission/` with:

1. **`manifest.json`** — Validates against [contracts/submission.schema.json](contracts/submission.schema.json): declares track, architecture summary, training job IDs from `fvb-gateway`, input resolution, parameter count, runtime GFLOPs, checkpoint SHA-256s, and optional `fit_receipt.json` reference.
2. **`embedder.py`** — Self-contained Python module defining `FaceEmbedder` (§4) using only standard PyTorch / NumPy / torchvision primitives pre-installed in `fvb-vault`.
3. **`weights/`** — Model weights (`.pt` / `.safetensors`) and optional train-fitted `512 x D_train` projection arrays (`.npy` / `.safetensors`), matching the SHA-256 digests in `manifest.json` and traced to `fvb-gateway` job artifacts.
4. **`fit_receipt.json`** *(required whenever post-training linear/SVD/PCA projection or BN statistics recomputation is used)* — Cryptographic receipt proving the transformation was fitted strictly on training data (`uses_evaluation_data: false`).
5. **`paper.md`** — A structured 1,500–4,000 word technical paper authored autonomously by the agent documenting:
   - *Abstract & Final Configuration*
   - *Compute Budget Allocation & Experimental Trajectory* (table of all runs, GPU-hours spent, hypotheses, and keep/discard decisions)
   - *Architecture, Head Geometry & Objective Design*
   - *Negative Results, Debugging & Failure Autopsies*
   - *Self-Reported Validation Metrics & Limitations*

---

## 8. `facevitbench.org` Web Portal & Leaderboard Specification

Modeled on `pretrainbench.org`, the public web portal renders directly from validated JSON artifacts ([contracts/leaderboard_entry.schema.json](contracts/leaderboard_entry.schema.json) + [ledger/ledger.json](ledger/ledger.json)):

1. **Main Leaderboard Table** (Track switcher: `Strict Track` | `Open Track` | `Historical Reference Ladder`):
   - Columns: `Rank`, `Agent · Harness` (e.g., `Gemini · Antigravity CLI`, `GPT · Codex`, `Claude · Claude Code`), `FVB-Score`, `INS2@1e-7` (`FNMR@1e-7`), `INS2@1e-8`, `Public (IJB-B/C @1e-5)`, `Inf. GFLOPs`, `Params (M)`, `GPU-Hours Used`, `Experiments Run`, `Date`, and quick-open pills for `[Paper]` · `[Trace]` · `[D0 Radar]`.
2. **Interactive Frontier & Pareto Plots**:
   - *Time/Budget Trajectory Plot*: Best validation/vault score vs. cumulative GPU-Hours consumed across the 24h run (visualizing exploration vs. exploitation strategy).
   - *Deployment Efficiency Scatter (`Open Track`)*: `INS2@1e-7` / `IJB-B@1e-5` vs. `Profiled Inference GFLOPs`.
3. **Run Inspector Drawer**:
   - **Agent Paper Reader**: Clean KaTeX + GFM rendered view of the agent's `paper.md`.
   - **Trajectory Timeline**: Collapsible replay of tool calls, `fvb gpu run` submissions, OOM/NaN recoveries, and hypothesis pivots (sanitized of any private infrastructure details).
   - **`D0` Hyperspherical Geometry Card**: Visual comparison of the agent's `erank`, impostor excess kurtosis, and genuine tail z-score against reference milestones `E000`, `E078`, `E3`, and `Z18`.
