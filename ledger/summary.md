# FaceViTBench Authoritative Experiment Ledger Summary

- **Schema version**: `1.0.0`
- **Generated on**: `2026-12-11`
- **Total canonical entries**: **109** (`33` directly extracted from machine-readable receipt JSONs + `76` curated & cross-checked from historical ledgers)
- **Campaigns covered**: `4` (2026-08-12 → 2026-12-10)
- **Formally closed negative/neutral axes**: `12`
- **Public sanitization**: Enabled (0 internal hostnames, 0 private IPs, 0 personal usernames, 0 server paths)

## 1. The Hill-Climb Frontier Ladder (Key Milestones)

| ID | Campaign | Scale | Readout | INS2@1e-8 | INS2@1e-7 | INS2@1e-6 | INS2@1e-5 | IJB-B@1e-5 | Key Single-Axis Breakthrough |
|---|---|---|---|---:|---:|---:|---:|---:|---|
| `E000` | `C1` | base (108px) | `bn2_512` | 62.00% | 73.72% | 83.53% | 90.94% | 84.21% | ViT-B Fast-Profile Reference Baseline |
| `E001` | `C1` | base (108px) | `bn2_512` | — | — | — | 95.73% | — | ViT-B + LayerScale (init=1e-5) |
| `E006` | `C1` | base (108px) | `bn2_512` | — | — | — | 96.08% | — | ViT-B + LayerScale + Attention Sink (10ep) |
| `E011` | `C1` | base (108px) | `bn2_512` | 78.80% | 87.21% | 93.45% | 97.11% | — | Critical LR Mining: lr=2.5e-3 under LayerScale |
| `E012` | `C1` | base (108px) | `bn2_512` | — | — | 93.67% | 97.23% | — | Critical LR Optimum: lr=5e-3 |
| `E014` | `C1` | base (108px) | `bn2_512` | — | — | 94.76% | 97.81% | — | SwiGLU FFN on Sink@5e-3 (24x512) |
| `E020` | `C1` | base (108px) | `bn2_512` | — | — | — | 97.96% | — | SwiGLU + d32x384 Geometry (0% FLOPs Ceiling) |
| `E023` | `C1` | base (168px) | `bn2_512` | — | — | — | 98.04% | 91.12% | Resolution Axis: 168px / Patch 14 (Same 144 Tokens) |
| `E028` | `C1` | base (168px) | `bn2_512` | 89.20% | — | — | 99.01% | 92.17% | Muon Orthogonalized Optimizer (99% Tier Breakthrough) |
| `E029a` | `C1` | xl (168px) | `bn2_512` | — | — | — | 99.19% | 93.26% | ViT-XL (4x Width, 8 Heads, 388M) + Champion Recipe |
| `E031a` | `C1` | base (168px) | `bn2_512` | — | — | — | 99.07% | 93.11% | Base Champion (10% PFC): NormMatch x GeGLU x Muon |
| `E033` | `C1` | xl (168px) | `bn2_512` | — | — | 97.96% | 99.26% | 92.53% | XL Campaign-1 Champion: 388M GeGLU x NormMatch x Muon |
| `E035` | `C1` | base (168px) | `bn2_512` | 89.02% | 94.38% | 97.51% | 99.08% | 92.80% | 4 Register Tokens Replacing Attention-Sink (Campaign 2 Base) |
| `E056` | `C2` | base (168px) | `bn2_512` | 89.35% | 94.84% | 97.75% | 99.19% | 92.76% | ε-Softmax Sweet Spot (ε=0.025, First Campaign-2 Promotion) |
| `E060` | `C2` | base (168px) | `bn2_512` | 90.95% | 95.37% | 97.97% | 99.24% | 93.03% | Unfreeze PartialFC Sampling: 10% -> 100% Full-Class Softmax |
| `E078` | `C2` | base (168px) | `bn2_512` | 91.50% | 95.70% | 98.07% | 99.27% | 93.24% | Speedrun Compose Champion: QK-Norm@8e-3 + PFC-LR x4 |
| `E082` | `C2` | base (168px) | `bn2_512` | 91.14% | — | 97.97% | — | 93.52% | Speedrun #3: +Value Residual Learning (All-Time IJBB Record) |
| `E094` | `C2` | xl (168px) | `bn2_512` | 91.10% | 95.81% | 98.30% | 99.37% | 92.70% | XL x E078 Speedrun Recipe (Head-LR x4, 388M) |
| `W02_HEAD1024_BN1` | `C3` | base (108px) | `bn1_512` | 74.74% | 84.27% | 91.36% | 95.90% | 88.50% | Wide Training Head 1024 -> BN1 512-d Export |
| `W03_HEAD1024_SVD512` | `C3` | base (108px) | `bn2_l2_svd512_l2` | 75.16% | 84.94% | 91.84% | 96.18% | — | Standard Baseline: Wide Head 1024 + Train-Fitted Uncentered SVD->512 |
| `S0_BRIDGE` | `C4` | base (168px) | `bn2_l2_svd512_l2` | 91.88% | 95.70% | 98.05% | 99.26% | 93.08% | 168px Wide-Head SVD512 Bridge (Cosine v2 + Tail-SWA) |
| `S0_A1` | `C4` | base (168px) | `bn2_l2_svd512_l2` | 91.54% | 95.92% | 98.24% | 99.35% | 93.42% | Stage 0 A1: Clean 168px Anchor (h1024 + Tail-SWA, Beats 388M XL) |
| `S1_B1` | `C4` | base (168px) | `bn2_l2_svd512_l2` | 91.64% | 96.00% | 98.30% | 99.37% | 93.18% | Stage 1 B1: A1 + CWD + Alignment Jitter + ε-Softmax(0.015) |
| `S1_B3` | `C4` | base (168px) | `bn2_l2_svd512_l2` | 92.58% | 96.40% | 98.51% | 99.47% | 92.85% | Stage 1 B3: Channel-Gated SDPA + L24/28/32 Multi-Layer Fusion + Head-2048->SVD512 |
| `S2_C2` | `C4` | base (168px) | `bn2_l2_svd512_l2` | 92.61% | 96.51% | 98.55% | 99.49% | 93.03% | Stage 2 C2: C1 + ViT-8R (8 Registers) + 4-Tap Fusion (L20/24/28/32) |
| `S2_C4` | `C4` | base (168px) | `bn2_l2_svd512_l2` | 93.16% | 96.67% | 98.62% | 99.51% | 92.76% | Stage 2 C4: C1 + Foldable Head-4096 -> Train-SVD512 (Pure 10ep Record) |
| `S2_C5` | `C4` | base (168px) | `bn2_l2_svd512_l2` | 93.50% | 96.90% | 98.74% | 99.55% | 93.24% | Stage 2 C5: WF12M Born-Again Dual-Teacher Self-Distillation (All-Time Champion) |

## 2. Campaign Breakdown

| Campaign | Date Range | Entries | Champions | Objective |
|---|---|---:|---|---|
| `C1_arch_and_optim` | 2026-08-12 to 2026-08-29 | 43 | `E028`, `E031a`, `E033`, `E035` | Climb ViT-B INS2 TAR@FAR=1e-5 from 90.94% past 95% -> 97% -> 99% under frozen 10% PFC budget and cross-validate on IJB-B. |
| `C2_tight_far_and_speedrun` | 2026-08-29 to 2026-09-12 | 42 | `E056`, `E060`, `E078`, `E082`, `E094`, `E095` | Tighten primary INS2 operating point 10x to FAR=1e-6 while pushing IJB-B@1e-5; unlock full-class PFC and LLM speedrun optimization techniques. |
| `C3_wide_head_and_fold_108` | 2026-11-23 to 2026-12-02 | 10 | `W03_HEAD1024_SVD512`, `F04_WSD_TAIL_EMA_108` | Decouple training classification dimension (1024/2048) from 512-d deployment via lossless train-fitted SVD; audit BN-rebuild leakage, FC2-fold, SplitMoE, and WSD. |
| `C4_ins2_1e7_frontier` | 2026-12-03 to 2026-12-10 | 14 | `S0_A1`, `S1_B3`, `S1_B4`, `S2_C3`, `S2_C4`, `S2_C5` | Tighten target another 10x to INS2@1e-7 on strict 512-d ViT-B (WF12M 10ep, zero test leakage) guided by quantitative D0 tail autopsy. |

## 3. Six Emergent Scientific Laws

- **Recipe Dominates Raw Capacity** (`LAW_01_RECIPE_OVER_CAPACITY`): Under fixed WF12M 10ep budget, scaling ViT-B (114M, 90.94%) to plain ViT-XL (454M) drops INS2@1e-5 to 88.40% (-2.55pp), whereas applying the discovered recipe to 97M Base reaches 99.07% / 93.11% IJB-B and eventually 99.55% / 96.91%@1e-7 (S2_C5), outperforming 4x-larger ViT-XL E094 across every INS2 FAR. *(Evidence: `E000`, `XL_BASE`, `E028`, `E031a`, `E094`, `S2_C5`)*
- **Multiplicative Interactions Beat Additive Expansion** (`LAW_02_MULTIPLICATIVE_OVER_ADDITIVE`): Every major positive lever acts multiplicatively on residual, FFN, spectral, or channel geometry (LayerScale, SwiGLU/GeGLU, NormMatch, Muon, Channel-Gated SDPA), while all additive parameter expansions at constant FLOPs (four MoE variants, depth>48, wide-shallow swaps, weight-tied loops) fail. *(Evidence: `E001`, `E020`, `E028`, `E030`, `E021b`, `E022`, `E066`, `E067`, `F05_SPLITMOE_AUDIT`, `E070`, `S1_B3`)*
- **Single Benchmarks Lie: Ceiling Compression & Hardening Seesaw** (`LAW_03_DUAL_BENCHMARK_DISTORTION`): Architectural deltas are compressed ~10x near INS2@1e-5 ceiling and amplified ~3x on IJB-B@1e-5. Moreover, naive hardening levers (higher margin, stronger flip/aug, higher backbone LR alone) systematically trade IJB-B@1e-5 away for extreme-tail 1e-6 gains unless paired with co-adapted head dynamics (QK-Norm@8e-3 + PFC-LRx4) or HarDis attention decorrelation. *(Evidence: `E028`, `E029a`, `E031a`, `E048`, `E050`, `E077`, `E078`, `S2_C3`)*
- **Decouple Training Classification Dimension from Deployment Dimension** (`LAW_04_DECOUPLED_TRAIN_EVAL_DIM`): Training in a wider classification embedding space (1024/2048/4096-d) and folding back to 512-d via strictly train-fitted uncentered SVD preserves cosine geometry losslessly (~0.0000pp delta vs raw high-d) while yielding massive gains (+3.80pp INS2@1e-6 on 108px baseline; +0.40pp @1e-7 via Head-4096 in Stage 2 C4). Full PCA whitening catastrophically destroys cosine verification (-25.27pp). *(Evidence: `W01_HEAD512`, `W02_HEAD1024_BN1`, `W03_HEAD1024_SVD512`, `W04_HEAD1024_PCA_WHITEN`, `S1_B3`, `S2_C4`)*
- **Ultra-Low-FAR Gains Decompose into Orthogonal Positive-Variance & Negative-Tail Axes** (`LAW_05_ORTHOGONAL_POSITIVE_NEGATIVE_TAIL`): Quantitative D0 tail autopsy reveals 70% of Top-743 1e-7 false accepts come from just 50 doppelganger identity pairs while missed positives are sharp high-norm pose/alignment variations. Channel-Gated SDPA + MLF (B3) crushes genuine variance, whereas Update-4x + Patch-Muon + CWD (B4) increases effective rank and drops the impostor threshold; Born-Again Dual-Teacher KD (C5) captures both simultaneously (erank 560.5, 96.91%@1e-7). *(Evidence: `S0_A1`, `S0_A2`, `S1_B3`, `S1_B4`, `S2_C5`)*
- **Hill Climbing Fails Without Leakage & Transfer Guards** (`LAW_06_GUARD_AGAINST_FAKE_ALTITUDE`): Two seductive 'false climbs' were caught by strict protocol discipline: (1) 4-epoch sieve +1.62pp (E008 ConvFFN) vanished completely at 10 epochs (E009); (2) test-set BN-rebuild produced an illusory +0.44pp INS2@1e-6 jump (E094-bnfix) that completely disappeared (-0.01pp) when strictly re-run on clean WF12M training crops (F03). *(Evidence: `E008`, `E009`, `E094_BNFIX_AUDIT`, `F03_BNFIX_WF12M_AUDIT`)*

## 4. Museum of Closed Axes (Negative & Neutral Evidence)

| Axis | Evidence IDs | Verdict |
|---|---|---|
| **Sparse & Routed MoE (4 Independent Attempts)** | `E021b`, `E022`, `E066`, `E067`, `F05_SPLITMOE_AUDIT` | Closed negative. Router autopsy proved uniform routing (entropy 1.0980 vs ln3=1.0986) and zero degradation specialization under homogeneous aligned faces. |
| **Non-Linear / Overlapping / Expanding Patch Stems** | `E002`, `E026`, `E034` | Closed negative. Single linear patchify (k14@168) is optimal. |
| **Single-Resolution 2D RoPE + AttnPool Dynamic Resolution** | `E036a`, `E036b` | Closed negative. Complete cross-grid collapse (0.84% @112px, 3.31% @168px from 224px); ViT attention is strictly grid-specific. |
| **Token-for-Width, Wide-Shallow Swaps & Extreme Depth (>48)** | `E018`, `E019`, `E025`, `E045`, `E046` | Closed negative. 144 spatial tokens and d32xw384 form the compute-optimal basin. |
| **Looped Weight-Tied Transformer Blocks** | `E070` | Closed negative (-4.60pp IJB-B@1e-5). Deep discriminative layers require distinct weights. |
| **ArcFace / AdaFace / FunFace / High CosFace Margin (m>=0.5)** | `GOAL_A`, `GOAL_B`, `E048`, `E049`, `E058`, `E063`, `E092`, `E093` | Closed negative. Static CosFace m=0.4 is the robust joint optimum; higher margin damage intensifies 4x under full sampling. |
| **Naive Photometric 2x / Flip 0.5 / Random-Patch DPAP** | `E050`, `E051`, `E096` | Closed negative/neutral. Strong random augmentations hurt IJB-B@1e-5; only targeted mild affine alignment jitter paid off in Stage 1. |
| **Clean-Data Head-BN Statistics Rebuild** | `E094_BNFIX_AUDIT`, `F03_BNFIX_WF12M_AUDIT` | Closed negative (-0.01pp on clean WF12M). Apparent +0.44pp gain was test-distribution leakage. |
| **Whitened PCA Dimensionality Reduction** | `W04_HEAD1024_PCA_WHITEN` | Closed negative (-25.27pp). Use uncentered SVD instead. |
| **NorMuon Composed with NormMatch** | `O1`, `E032` | Closed negative (-0.75pp IJB-B). Both normalize along the magnitude axis and interfere. |
| **High-Cosine Interclass Negative Filtering (>0.8)** | `E052` | Closed neutral (±0.03pp). Negligible >0.8 duplicate-ID population in WF12M. |
| **Weak Isotropic-Tail & Prototype Repulsion Aux** | `S1_B2` | Closed negative (-0.06pp @1e-7 vs B1) without moving effective rank. |

## 5. Benchmark & Public Disclosure Policy

- **IJB-B (`Public`)**: 227,630 aligned images, 12,115 templates, 10,270 positive pairs, 8,000,000 negative pairs — primary open reproducibility leaderboard in `FaceViTBench`.
- **INS2 (`Private-172k, Protocol-Audited`)**: 172,445 images, 5,356 identities, 2,240,990 positive pairs, 7,432,078,474 negative pairs, int64 200,001-bin exact histogram — primary ultra-low-FAR (`1e-6`/`1e-7`/`1e-8`) hill-climbing instrument.

