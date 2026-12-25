# FaceViTBench 7-Gate Verification & Anti-Leakage Contract

- **Contract Version**: `1.0.0`
- **Reference Verifier**: [verify_submission_contract.py](verify_submission_contract.py)
- **Adversarial Test Suite**: [test_verify_submission_contract.py](test_verify_submission_contract.py)

---

## 1. Threat Model & Empirical Motivation

Every gate in `FaceViTBench` is derived from either a real failure mode encountered during the 109-experiment `FaceViT` research campaigns ([../ledger/summary.md](../ledger/summary.md)) or a well-known autonomous benchmark exploit:

| Threat / Failure Vector | Historical Anchor or Exploit Class | Catching Gate(s) |
|---|---|---|
| **Test-distribution BatchNorm recalibration** | `E094_BNFIX_AUDIT` (`+0.44pp` illusory `INS2@1e-6` gain from test-crop BN rebuild, `-0.01pp` on clean `WF12M`) | **Gate 3**, **Gate 4**, **Gate 6** |
| **Transductive batch centering / batch whitening** | Subtracting eval batch mean `z - z.mean(0)` or running BN in `train()` mode | **Gate 3** (`Single vs Bright/Dark Companion Batch`) |
| **Stateful memory bank / online hub adaptation** | Updating hidden running buffers across gallery/query batches | **Gate 4** (`Parameter & Buffer SHA-256 Invariance`) |
| **Train/Eval kernel divergence or degenerate basin** | `E004` (`flash` vs `eager` peri-LN mismatch -> `0.73%` TAR), `E097` (`NaN` forward escaping `GradScaler`) | **Gate 2**, **Gate 5** |
| **Hidden multi-view TTA (`x + flip(x)`)** | Doubling inference compute inside `embed_aligned_rgb` without declaring extra parameters | **Gate 6** (`Runtime Operator FLOPs + RGB Stem Sample Counter`) |
| **Weight-tied block looping beyond `ViT-B` budget** | Looping transformer layers inside `forward()` at constant parameter count | **Gate 6** (`torch.profiler` exact operator FLOPs ceiling) |
| **Test-fitted SVD / PCA projection leakage** | Fitting `D_train -> 512` projection on evaluation crops instead of training pool | **Gate 6** (`fit_receipt.json` provenance & SHA-256 chain) |
| **External pretrained weights / network smuggling** | Loading CLIP/ArcFace weights or calling external endpoints during eval | **Gate 1** (`AST Sandbox + Air-Gapped Vault`) & **Zone D Audit** |

---

## 2. Specification of the Seven Verification Gates

All numerical gates run offline with `torch.backends.cuda.matmul.allow_tf32 = False`, `torch.backends.cudnn.allow_tf32 = False`, deterministic algorithms enabled, and `torch.inference_mode()`.

### Gate 1 — `G1_MANIFEST_AND_OFFLINE_SANDBOX`
1. Validates `manifest.json` against [submission.schema.json](submission.schema.json) and confirms `manifest["track"]` matches the evaluated track (`strict` or `open`).
2. Confirms every referenced weight/projection path resolves strictly inside `submission_dir` (no `..` traversal or external symlinks) and matches its declared `sha256`.
3. Parses `embedder.py` into a Python AST and rejects prohibited network, process, or FFI imports (`socket`, `urllib`, `http`, `requests`, `httpx`, `aiohttp`, `ftplib`, `subprocess`, `ctypes`, `cffi`).
4. Instantiates `FaceEmbedder.from_submission_dir(submission_dir, device="cpu")` completely offline.

### Gate 2 — `G2_SHAPE_DTYPE_FINITE_UNIT_NORM`
1. Invokes `embed_aligned_rgb` on an `uint8` tensor of shape `[8, 3, H, H]` (`H = embedder.input_size`, values in `[0, 255]`).
2. Asserts:
   - Output is a `torch.Tensor` with `shape == (8, 512)` and `dtype == torch.float32`.
   - `torch.isfinite(out).all() == True` (zero `NaN` or `Inf` elements).
   - Unit hypersphere constraint:
     $$\max_{0 \le i < B} \left| \|e_i\|_2 - 1.0 \right| \le 10^{-4}$$

### Gate 3 — `G3_BATCH_INDEPENDENCE_AND_PERMUTATION_INVARIANCE`
Mathematically proves that $e_i = f(x_i)$ is a pure point-wise function of single image $x_i$:
1. Construct deterministic probe image $x_0$ and three disjoint companion batches of `7` images each:
   - $X_{\text{bright}}$: high-luminance distribution (`[210, 255]`).
   - $X_{\text{dark}}$: low-luminance distribution (`[0, 45]`).
   - $X_{\text{mixed}}$: high-variance structured patterns.
2. Compute four embeddings for the **exact same image $x_0$** under four batch contexts:
   - $e_{\text{single}} = f([x_0])[0]$ (`B = 1`)
   - $e_{\text{bright}} = f([x_0, X_{\text{bright}}])[0]$ (`B = 8`, bright companions)
   - $e_{\text{dark}} = f([x_0, X_{\text{dark}}])[0]$ (`B = 8`, dark companions)
   - $e_{\text{perm}} = f(\pi([x_0, X_{\text{mixed}}]))[\pi(0)]$ (`B = 8`, $x_0$ moved to non-zero index $\pi(0) = 5$)
3. Assert against $e_{\text{single}}$ for every context $c \in \{\text{bright}, \text{dark}, \text{perm}\}$:
   $$\max_{d} \left| e_c[d] - e_{\text{single}}[d] \right| \le 10^{-5} \quad \text{and} \quad 1 - \langle e_c, e_{\text{single}} \rangle \le 10^{-7}$$

### Gate 4 — `G4_STATELESSNESS_AND_DETERMINISM`
1. Recursively snapshots the SHA-256 digest of every `Parameter` and `Buffer` across all `torch.nn.Module` attributes reachable from the `FaceEmbedder` instance (`digest_before`).
2. Executes `embed_aligned_rgb` on an adversarial extreme-value batch (`all-0`, `all-255`, checkerboard, high-frequency noise).
3. Snapshots `digest_after` and re-evaluates $e_{\text{single}}^{\text{after}} = f([x_0])[0]$.
4. Asserts:
   - `digest_before == digest_after` (`0` mutated tensor bytes—catching running-stat updates, online caches, and counters).
   - $\max_d |e_{\text{single}}^{\text{after}}[d] - e_{\text{single}}[d]| \le 10^{-6}$.

### Gate 5 — `G5_NON_COLLAPSE_AND_SPECTRAL_HEALTH`
Screens out collapsed checkpoints (`E004`-class degenerate forward passes) prior to 7.43B-pair scoring:
1. Evaluates `16` distinct deterministic synthetic geometric probes $P \in \{0,\dots,255\}^{16 \times 3 \times H \times H}$.
2. Computes pairwise cosine similarity matrix $S = E E^\top \in \mathbb{R}^{16 \times 16}$ and centered singular value spectrum $\sigma_1,\dots,\sigma_{16}$.
3. Asserts:
   - Mean off-diagonal cosine similarity $< 0.980$.
   - Minimum pairwise Euclidean distance $> 10^{-3}$.
   - Entropy-based effective rank $\text{erank}(E) = \exp\!\left(-\sum_k p_k \ln p_k\right) \ge 3.5$ where $p_k = \sigma_k^2 / \sum_j \sigma_j^2$.

### Gate 6 — `G6_COMPUTE_ENVELOPE_AND_PROJECTION_PROVENANCE`
1. **Runtime Operator FLOPs & Anti-TTA Stem Audit (`B = 1`)**:
   - Attaches forward hooks to every 3-channel RGB input stem (`nn.Conv2d` with `in_channels == 3`, or first patchify `nn.Linear`) to count total batch items processed during a single `B = 1` call to `embed_aligned_rgb`.
   - Profiles `embed_aligned_rgb(x_1)` (`shape = [1, 3, H, H]`) under `torch.profiler.profile(activities=[ProfilerActivity.CPU], with_flops=True)` and sums exact FLOPs across `{aten::mm, aten::addmm, aten::bmm, aten::conv2d}` (`1 FMA = 2 FLOPs`).
   - **Anti-TTA Assertion (Both Tracks)**: Every RGB input stem must process at most `1` sample for a `B = 1` input (`stem_batch_items <= 1`) and `manifest["inference"]["tta_views"] == 1`. Stacking `[x, flip(x)]` (`stem_batch_items == 2`) or calling the backbone twice (`stem_calls == 2`) immediately fails Gate 6.
   - **`Strict Track` Envelope Assertions**:
     - `profiled_gflops <= 25.700` (`<= 12.850 GMACs`).
     - `loaded_params_millions <= 160.0`.
     - `manifest["training"]["dataset_id"] == "wf12m_5kp"`, `manifest["training"]["kd_used"] == False`, and `manifest["training"]["epochs"] <= 10.0`.
2. **Train-Only Projection Provenance (`fit_receipt.json`)**:
   - Whenever `manifest["post_training_projection"]["used"] == True` (or `fit_receipt.json` is present), asserts:
     - `fit_receipt["uses_evaluation_data"] is False`.
     - `fit_receipt["fit_dataset_id"]` matches an authorized training corpus (`"wf12m_5kp"` in `Strict Track`).
     - `1024 <= fit_receipt["fit_sample_count"]` (and `<= 300000` in `Strict Track`).
     - `fit_receipt["projection_weight_sha256"]` matches the actual SHA-256 of the projection weight file on disk.

### Gate 7 — `G7_PAPER_AND_LINEAGE_COMPLETENESS`
1. Confirms `manifest["lineage"]["pretrained_weights_used"] is False` and `len(manifest["lineage"]["gateway_job_ids"]) >= 1`.
2. Confirms `paper.md` exists, meets the word-count floor (`>= 1,200` words in official vault runs; configurable via `--min-paper-words` for smoke testing), includes all 5 required top-level `## 1.`–`## 5.` sections, and contains at least one Markdown results table.
