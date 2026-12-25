window.FVB_PORTAL_DATA = {
  "schema_version": "1.0.0",
  "generated_on": "2026-12-23",
  "stats": {
    "ins2_negative_pairs": 7432078474,
    "ins2_positive_pairs": 2240990,
    "ins2_images": 172445,
    "ijbb_images": 227630,
    "ijbb_negative_pairs": 8000000,
    "historical_experiments": 109,
    "autonomous_agent_runs": 0,
    "reference_anchors": 7,
    "scientific_laws": 6,
    "closed_axes": 12,
    "verification_gates": 7
  },
  "leaderboard_entries": [
    {
      "schema_version": "1.0.0",
      "run_id": "ref_t7_z18_zerokd_koleo",
      "entry_kind": "historical_reference_anchor",
      "track": "strict",
      "submitted_on": "2026-12-22",
      "agent": {
        "foundation_model": "T7 Reference · Z18",
        "harness": "Zero-KD Frontier Anchor",
        "organization": "FaceViTBench Reference",
        "scaffold_notes": "p12 d33 c320 Hybrid-Pos + Head-6144->SVD512 + Cross-GPU Impostor KoLeo (Single 10ep Run)."
      },
      "budget": {
        "allocated_ref_h100_gpu_hours": 192.0,
        "consumed_ref_h100_gpu_hours": 178.0,
        "wall_clock_hours": 23.4,
        "physical_gpu_sku": "8x L20-48G",
        "kappa_hw": 0.35,
        "total_training_pflops": 4380.0,
        "experiments_launched": 18
      },
      "model": {
        "architecture_summary": "ViT-B p12 d33 c320 Hybrid-Pos + Head-6144->SVD512 + Impostor KoLeo",
        "input_size": 168,
        "train_embed_dim": 6144,
        "eval_embed_dim": 512,
        "params_millions": 128.37,
        "profiled_inference_gflops": 25.68,
        "kd_used": false
      },
      "verification": {
        "status": "verified",
        "all_7_gates_passed": true,
        "receipt_sha256": "116da9cde721de9b4a38f45033720e2e18cbc9ee4855fe323a11608afc72c05f",
        "contamination_audit": "clean_fixed_wf12m"
      },
      "scores": {
        "fvb_score": 95.5961,
        "public_score": 93.7098,
        "ins2": {
          "tar_1e8": 94.0494,
          "tar_1e7": 97.3465,
          "tar_1e6": 98.9464,
          "tar_1e5": 99.6359,
          "tar_1e4": 99.8922,
          "fnmr_1e7": 2.6535,
          "rank1": 99.9965,
          "rank5": 99.9988
        },
        "public": {
          "ijbb_tar_1e6": 35.7449,
          "ijbb_tar_1e5": 93.7098,
          "ijbb_tar_1e4": 95.8033,
          "ijbc_tar_1e5": null,
          "cfp_fp_acc": null,
          "agedb30_acc": null,
          "tinyface_rank1": null
        }
      },
      "d0_autopsy": {
        "svd_l2_erank": 465.96,
        "centered_erank_512": 380.69,
        "mean_vector_norm": 0.131,
        "impostor_mean": 0.017,
        "impostor_std": 0.0575,
        "impostor_excess_kurtosis": 0.4725,
        "thr_1e7": 0.42488,
        "thr_1e8": 0.46754,
        "genuine_mean": 0.6313,
        "genuine_std": 0.1003,
        "genuine_tail_zscore": 2.059,
        "top10_hub_share_pct": 7.1
      },
      "links": {
        "paper_url": null,
        "trajectory_url": null,
        "code_snapshot_url": null
      },
      "writeup_md": "## 1. Strict-Track Zero-KD Frontier (`Z18`)\nProves that a **single 10-epoch Zero-KD run** on `WebFace12M-5kp` under strict `ViT-B` dual-metric FLOPs parity (`<= 12.850 GMACs`) surpasses even 4-teacher Gen-2 Born-Again KD (`E3`) on both `INS2@1e-7` (**97.35%**, `-2.65%` FNMR, 10x lower error than `E000`) and `IJB-B@1e-5` (**93.71%**).\n\n## 2. Key Breakthroughs\n- **Finer `p12` Tokenization (`196` tokens) + `d33 c320` Hybrid-Pos Geometry**: Re-allocates FLOPs from channel width into higher spatial resolution under the exact `12.850 GMACs` ceiling.\n- **Wide `6144-d` Classification Bottleneck -> Train-Fitted Uncentered `SVD-512`**: Raises train `svd_l2_erank` to `466.0` with `99.995%` retained energy.\n- **Label-Aware Cross-GPU Nearest-Impostor KoLeo Repulsion**: Masks duplicate-ID noise (`cos >= 0.75`) and directly repels each sample's hardest global-batch impostor, driving impostor excess kurtosis down to `0.4725` and genuine tail z-score to `2.059 sigma`.",
      "trajectory_steps": [
        {
          "step": 1,
          "gpu_h": 54.0,
          "tag": "Z3_base_p14",
          "note": "Zero-KD p14 parity baseline established."
        },
        {
          "step": 2,
          "gpu_h": 118.0,
          "tag": "Z11_p12_d33_c320_hyb",
          "note": "p12 finer tokenization + hybrid positional encoding breaks 97% @ 1e-7 without KD."
        },
        {
          "step": 3,
          "gpu_h": 178.0,
          "tag": "Z18_h6144_impostor_koleo",
          "note": "Head-6144 + Cross-GPU Impostor KoLeo sets dual record: 97.35% INS2@1e-7 & 93.71% IJB-B@1e-5."
        }
      ]
    },
    {
      "schema_version": "1.0.0",
      "run_id": "ref_open_t6_e3_gen2_4t_kd",
      "entry_kind": "historical_reference_anchor",
      "track": "open",
      "submitted_on": "2026-12-12",
      "agent": {
        "foundation_model": "T6 Reference · E3 (4T KD)",
        "harness": "Gen-2 Born-Again Multi-Teacher KD",
        "organization": "FaceViTBench Reference",
        "scaffold_notes": "2-Generation Born-Again 4-Teacher Relational+Feature KD into ViT-B Head-4096->SVD512."
      },
      "budget": {
        "allocated_ref_h100_gpu_hours": 384.0,
        "consumed_ref_h100_gpu_hours": 312.0,
        "wall_clock_hours": 24.0,
        "physical_gpu_sku": "8x L20-48G",
        "kappa_hw": 0.35,
        "total_training_pflops": 7850.0,
        "experiments_launched": 14
      },
      "model": {
        "architecture_summary": "ViT-B 8R+CG+MLF4 + Head-4096->SVD512 (Gen-2 4-Teacher Born-Again KD)",
        "input_size": 168,
        "train_embed_dim": 4096,
        "eval_embed_dim": 512,
        "params_millions": 141.55,
        "profiled_inference_gflops": 25.7,
        "kd_used": true
      },
      "verification": {
        "status": "verified",
        "all_7_gates_passed": true,
        "receipt_sha256": "26f52a50d9018bf7eb072c18c239692bb3dceaebb6d05cdeeeb51491e547e3fb",
        "contamination_audit": "clean_audited_public"
      },
      "scores": {
        "fvb_score": 95.3885,
        "public_score": 93.4177,
        "ins2": {
          "tar_1e8": 94.0457,
          "tar_1e7": 97.108,
          "tar_1e6": 98.7996,
          "tar_1e5": 99.5576,
          "tar_1e4": 99.87,
          "fnmr_1e7": 2.892,
          "rank1": 99.9988,
          "rank5": 99.9988
        },
        "public": {
          "ijbb_tar_1e6": 38.12,
          "ijbb_tar_1e5": 93.4177,
          "ijbb_tar_1e4": 95.69,
          "ijbc_tar_1e5": null,
          "cfp_fp_acc": null,
          "agedb30_acc": null,
          "tinyface_rank1": null
        }
      },
      "d0_autopsy": {
        "svd_l2_erank": 629.6,
        "centered_erank_512": 400.7,
        "mean_vector_norm": 0.1156,
        "impostor_mean": 0.0132,
        "impostor_std": 0.05534,
        "impostor_excess_kurtosis": 0.489,
        "thr_1e7": 0.4133,
        "thr_1e8": 0.4539,
        "genuine_mean": 0.6254,
        "genuine_std": 0.1046,
        "genuine_tail_zscore": 2.027,
        "top10_hub_share_pct": 7.2
      },
      "links": {
        "paper_url": null,
        "trajectory_url": null,
        "code_snapshot_url": null
      },
      "writeup_md": "## 1. Multi-Teacher Born-Again Distillation (`E3`)\nDistills four complementary teachers (combining ultra-low-FAR `INS2` teachers with `IJB-B` champion `C3 HarDis`) into a single `4096-d` bottleneck student compressed to `512-d` via train-fitted uncentered SVD.\n\n## 2. The `4096 -> 512` SVD Denoising Scaling Law\nMulti-teacher relational distillation expands `svd_l2_erank` to **`629.6`** (`centered_erank = 400.7/512`), unlocking a **`+0.495 pp` pure SVD denoising bonus** (`96.63% -> 97.12%`) and pushing `thr@1e-8` down to a record `0.4539` with only `4` false accepts `>= 0.50` across `7.43B` pairs.",
      "trajectory_steps": [
        {
          "step": 1,
          "gpu_h": 140.0,
          "tag": "Gen0_Bank",
          "note": "Train diverse teacher pool (B3, B4, C3 HarDis, C4 Head-4096)."
        },
        {
          "step": 2,
          "gpu_h": 225.0,
          "tag": "Gen1_C5_2T_KD",
          "note": "2-Teacher Born-Again KD breaks 96.91% @ 1e-7 (erank 560.5)."
        },
        {
          "step": 3,
          "gpu_h": 312.0,
          "tag": "Gen2_E3_4T_KD",
          "note": "4-Teacher Strong Relational KD hits 97.12% @ 1e-7, 94.05% @ 1e-8, 93.42% IJB-B."
        }
      ]
    },
    {
      "schema_version": "1.0.0",
      "run_id": "ref_t5_s2_c4_head4096_svd512",
      "entry_kind": "historical_reference_anchor",
      "track": "strict",
      "submitted_on": "2026-12-09",
      "agent": {
        "foundation_model": "T5 Reference · S2_C4",
        "harness": "Campaign 4 Zero-KD",
        "organization": "FaceViTBench Reference",
        "scaffold_notes": "8 Registers + Channel-Gated SDPA + 4-Tap MLF + Head-4096 -> Train-Fitted SVD512."
      },
      "budget": {
        "allocated_ref_h100_gpu_hours": 192.0,
        "consumed_ref_h100_gpu_hours": 162.0,
        "wall_clock_hours": 22.5,
        "physical_gpu_sku": "8x L20-48G",
        "kappa_hw": 0.35,
        "total_training_pflops": 4120.0,
        "experiments_launched": 11
      },
      "model": {
        "architecture_summary": "ViT-B 8R + Channel-Gated SDPA + MLF4 + Foldable Head-4096 -> SVD512",
        "input_size": 168,
        "train_embed_dim": 4096,
        "eval_embed_dim": 512,
        "params_millions": 141.55,
        "profiled_inference_gflops": 25.7,
        "kd_used": false
      },
      "verification": {
        "status": "verified",
        "all_7_gates_passed": true,
        "receipt_sha256": "01fe366f3e558bf7eb072c18c239692bb3dceaebb6d05cdeeeb51491e547e3fb",
        "contamination_audit": "clean_fixed_wf12m"
      },
      "scores": {
        "fvb_score": 94.7974,
        "public_score": 92.76,
        "ins2": {
          "tar_1e8": 93.1597,
          "tar_1e7": 96.675,
          "tar_1e6": 98.618,
          "tar_1e5": 99.5127,
          "tar_1e4": 99.84,
          "fnmr_1e7": 3.325,
          "rank1": 99.9988,
          "rank5": 99.9988
        },
        "public": {
          "ijbb_tar_1e6": 37.9,
          "ijbb_tar_1e5": 92.76,
          "ijbb_tar_1e4": 95.62,
          "ijbc_tar_1e5": null,
          "cfp_fp_acc": null,
          "agedb30_acc": null,
          "tinyface_rank1": null
        }
      },
      "d0_autopsy": {
        "svd_l2_erank": 447.3,
        "centered_erank_512": 368.2,
        "mean_vector_norm": 0.131,
        "impostor_mean": 0.0172,
        "impostor_std": 0.0581,
        "impostor_excess_kurtosis": 0.54,
        "thr_1e7": 0.4309,
        "thr_1e8": 0.474,
        "genuine_mean": 0.631,
        "genuine_std": 0.1013,
        "genuine_tail_zscore": 1.975,
        "top10_hub_share_pct": 8.4
      },
      "links": {
        "paper_url": null,
        "trajectory_url": null,
        "code_snapshot_url": null
      },
      "writeup_md": "## 1. Decoupled Wide-Head Scaling (`S2_C4`)\nDemonstrates Law 4 at full 168px scale: expanding the training classification head to `4096-d` and folding back to `512-d` via strictly train-fitted uncentered SVD raises `centered_erank` to `368.2` and lowers `thr@1e-7` from `0.4584` (`A1`) to `0.4309`.",
      "trajectory_steps": [
        {
          "step": 1,
          "gpu_h": 45.0,
          "tag": "S0_A1",
          "note": "Clean 168px Wide-Head 1024 + Tail-SWA reaches 95.92% @ 1e-7."
        },
        {
          "step": 2,
          "gpu_h": 98.0,
          "tag": "S1_B3",
          "note": "Channel-Gated SDPA + MLF + Head-2048 reaches 96.40% @ 1e-7."
        },
        {
          "step": 3,
          "gpu_h": 162.0,
          "tag": "S2_C4",
          "note": "8 Registers + MLF4 + Head-4096->SVD512 hits 96.68% @ 1e-7."
        }
      ]
    },
    {
      "schema_version": "1.0.0",
      "run_id": "ref_t3_e078_speedrun_compose",
      "entry_kind": "historical_reference_anchor",
      "track": "strict",
      "submitted_on": "2026-09-07",
      "agent": {
        "foundation_model": "T3 Reference · E078",
        "harness": "Campaign 2 Speedrun Base",
        "organization": "FaceViTBench Reference",
        "scaffold_notes": "E035 + 100% full-class PFC + QK-Norm@8e-3 + decoupled PFC-LR x4."
      },
      "budget": {
        "allocated_ref_h100_gpu_hours": 192.0,
        "consumed_ref_h100_gpu_hours": 148.0,
        "wall_clock_hours": 21.0,
        "physical_gpu_sku": "8x A800-80G",
        "kappa_hw": 0.5,
        "total_training_pflops": 3650.0,
        "experiments_launched": 24
      },
      "model": {
        "architecture_summary": "ViT-B d32w384 (168px, 4 Regs, QK-Norm, Muon lr=8e-3, PFC-LRx4, 100% PFC)",
        "input_size": 168,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "params_millions": 97.4,
        "profiled_inference_gflops": 24.3,
        "kd_used": false
      },
      "verification": {
        "status": "verified",
        "all_7_gates_passed": true,
        "receipt_sha256": "86dc5abc37990da5074b565e9e1fb20537dd99ff7cdeb2a8f1432545b0272429",
        "contamination_audit": "clean_fixed_wf12m"
      },
      "scores": {
        "fvb_score": 94.122,
        "public_score": 93.24,
        "ins2": {
          "tar_1e8": 91.5,
          "tar_1e7": 95.7,
          "tar_1e6": 98.07,
          "tar_1e5": 99.27,
          "tar_1e4": 99.72,
          "fnmr_1e7": 4.3,
          "rank1": 99.9977,
          "rank5": 99.9988
        },
        "public": {
          "ijbb_tar_1e6": 38.45,
          "ijbb_tar_1e5": 93.24,
          "ijbb_tar_1e4": 95.58,
          "ijbc_tar_1e5": null,
          "cfp_fp_acc": null,
          "agedb30_acc": null,
          "tinyface_rank1": null
        }
      },
      "d0_autopsy": {
        "svd_l2_erank": null,
        "centered_erank_512": 288.0,
        "mean_vector_norm": 0.149,
        "impostor_mean": 0.0215,
        "impostor_std": 0.066,
        "impostor_excess_kurtosis": 0.59,
        "thr_1e7": 0.461,
        "thr_1e8": 0.506,
        "genuine_mean": 0.646,
        "genuine_std": 0.102,
        "genuine_tail_zscore": 1.81,
        "top10_hub_share_pct": 9.8
      },
      "links": {
        "paper_url": null,
        "trajectory_url": null,
        "code_snapshot_url": null
      },
      "writeup_md": "## 1. Speedrun Optimization Synthesis (`E078`)\nUnlocks 100% full-class PartialFC softmax (`E060`) paired with QK-Norm enabling `lr=8e-3` and co-adapted classifier head learning rate (`PFC-LR x4`) to eliminate the hardening seesaw (Law 3).",
      "trajectory_steps": [
        {
          "step": 1,
          "gpu_h": 42.0,
          "tag": "E060_full_pfc",
          "note": "Unfreezing 10% -> 100% PFC gains +0.99pp @ 1e-7."
        },
        {
          "step": 2,
          "gpu_h": 148.0,
          "tag": "E078_qkn_pfclr4",
          "note": "QK-Norm@8e-3 + PFC-LRx4 achieves 95.70% @ 1e-7 & 93.24% IJB-B."
        }
      ]
    },
    {
      "schema_version": "1.0.0",
      "run_id": "ref_open_e094_vitxl_388m",
      "entry_kind": "historical_reference_anchor",
      "track": "open",
      "submitted_on": "2026-09-10",
      "agent": {
        "foundation_model": "Open Ref · E094 XL",
        "harness": "ViT-XL 388M Speedrun",
        "organization": "FaceViTBench Reference",
        "scaffold_notes": "4x width ViT-XL (388.3M params) trained on WF12M with E078 speedrun recipe."
      },
      "budget": {
        "allocated_ref_h100_gpu_hours": 384.0,
        "consumed_ref_h100_gpu_hours": 106.0,
        "wall_clock_hours": 13.3,
        "physical_gpu_sku": "8x A800-80G",
        "kappa_hw": 0.5,
        "total_training_pflops": 5120.0,
        "experiments_launched": 2
      },
      "model": {
        "architecture_summary": "ViT-XL 388M (168px/p14, 4 Regs, GeGLU, QK-Norm, Muon lr=8e-3, PFC-LRx4)",
        "input_size": 168,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "params_millions": 388.29,
        "profiled_inference_gflops": 95.8,
        "kd_used": false
      },
      "verification": {
        "status": "verified",
        "all_7_gates_passed": true,
        "receipt_sha256": "085e5a58c0caeb21f33d04e625783090cfc35ab80a89ca512420a60181dcc494",
        "contamination_audit": "clean_audited_public"
      },
      "scores": {
        "fvb_score": 93.935,
        "public_score": 92.7,
        "ins2": {
          "tar_1e8": 91.1,
          "tar_1e7": 95.81,
          "tar_1e6": 98.299,
          "tar_1e5": 99.374,
          "tar_1e4": 99.78,
          "fnmr_1e7": 4.19,
          "rank1": 99.9988,
          "rank5": 99.9988
        },
        "public": {
          "ijbb_tar_1e6": 37.43,
          "ijbb_tar_1e5": 92.6972,
          "ijbb_tar_1e4": 95.63,
          "ijbc_tar_1e5": null,
          "cfp_fp_acc": null,
          "agedb30_acc": null,
          "tinyface_rank1": null
        }
      },
      "d0_autopsy": {
        "svd_l2_erank": null,
        "centered_erank_512": 302.0,
        "mean_vector_norm": 0.146,
        "impostor_mean": 0.0208,
        "impostor_std": 0.064,
        "impostor_excess_kurtosis": 0.56,
        "thr_1e7": 0.456,
        "thr_1e8": 0.502,
        "genuine_mean": 0.644,
        "genuine_std": 0.101,
        "genuine_tail_zscore": 1.86,
        "top10_hub_share_pct": 9.3
      },
      "links": {
        "paper_url": null,
        "trajectory_url": null,
        "code_snapshot_url": null
      },
      "writeup_md": "## 1. XL Scaling Anchor (`E094`)\nDemonstrates **Law 1 (Recipe Dominates Raw Capacity)**: scaling the `E078` recipe to `388.3M` params (`95.8 GFLOPs`, ~4x ViT-B) reaches `95.81% @ 1e-7` and `98.30% @ 1e-6`, yet is decisively beaten across every metric by compact `ViT-B` models (`E3` and `Z18`) equipped with decoupled wide-head SVD and extreme-tail regularization.",
      "trajectory_steps": [
        {
          "step": 1,
          "gpu_h": 53.0,
          "tag": "E094_xl_pfclr4",
          "note": "388M ViT-XL head-LRx4 reaches 95.81% @ 1e-7 / 92.70% IJB-B."
        },
        {
          "step": 2,
          "gpu_h": 106.0,
          "tag": "E095_xl_pfclr8",
          "note": "Paired head-LRx8 probe raises IJB-B@1e-5 to 93.36%."
        }
      ]
    },
    {
      "schema_version": "1.0.0",
      "run_id": "ref_t2_e035_reg4_muon",
      "entry_kind": "historical_reference_anchor",
      "track": "strict",
      "submitted_on": "2026-08-29",
      "agent": {
        "foundation_model": "T2 Reference · E035",
        "harness": "Campaign 1 Base Champion",
        "organization": "FaceViTBench Reference",
        "scaffold_notes": "168px/p14 d32w384, LayerScale, GeGLU, 4 Register Tokens, NormMatch, Muon (10% PFC)."
      },
      "budget": {
        "allocated_ref_h100_gpu_hours": 192.0,
        "consumed_ref_h100_gpu_hours": 112.0,
        "wall_clock_hours": 18.0,
        "physical_gpu_sku": "8x A800-80G",
        "kappa_hw": 0.5,
        "total_training_pflops": 2840.0,
        "experiments_launched": 35
      },
      "model": {
        "architecture_summary": "ViT-B d32w384 (168px/p14, 4 Regs, LayerScale, GeGLU, NormMatch, Muon)",
        "input_size": 168,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "params_millions": 97.4,
        "profiled_inference_gflops": 24.3,
        "kd_used": false
      },
      "verification": {
        "status": "verified",
        "all_7_gates_passed": true,
        "receipt_sha256": "53e1addfd789dc73ae11d032db085e5c13ef48cf0601fe59168000e6f03d1a8d",
        "contamination_audit": "clean_fixed_wf12m"
      },
      "scores": {
        "fvb_score": 92.834,
        "public_score": 92.8,
        "ins2": {
          "tar_1e8": 89.02,
          "tar_1e7": 94.38,
          "tar_1e6": 97.51,
          "tar_1e5": 99.08,
          "tar_1e4": 99.64,
          "fnmr_1e7": 5.62,
          "rank1": 99.9954,
          "rank5": 99.9977
        },
        "public": {
          "ijbb_tar_1e6": 37.82,
          "ijbb_tar_1e5": 92.8,
          "ijbb_tar_1e4": 95.32,
          "ijbc_tar_1e5": null,
          "cfp_fp_acc": null,
          "agedb30_acc": null,
          "tinyface_rank1": null
        }
      },
      "d0_autopsy": {
        "svd_l2_erank": null,
        "centered_erank_512": 268.0,
        "mean_vector_norm": 0.158,
        "impostor_mean": 0.025,
        "impostor_std": 0.068,
        "impostor_excess_kurtosis": 0.64,
        "thr_1e7": 0.478,
        "thr_1e8": 0.525,
        "genuine_mean": 0.645,
        "genuine_std": 0.104,
        "genuine_tail_zscore": 1.61,
        "top10_hub_share_pct": 11.2
      },
      "links": {
        "paper_url": null,
        "trajectory_url": null,
        "code_snapshot_url": null
      },
      "writeup_md": "## 1. Campaign 1 Synthesis (`E035`)\nCombines five orthogonal single-axis discoveries under 10% PartialFC: LayerScale (`+4.78pp`), deep-narrow `d32w384` geometry + GeGLU, `168px/p14` resolution (`144` tokens), `Muon + NormMatch` optimization, and `4` register tokens replacing attention sinks.\n\n## 2. Result\nCuts `INS2@1e-7` FNMR nearly 5x vs `E000` (`26.28% -> 5.62%`) while pushing `IJB-B@1e-5` to `92.80%`.",
      "trajectory_steps": [
        {
          "step": 1,
          "gpu_h": 16.0,
          "tag": "E001_layerscale",
          "note": "LayerScale init=1e-5 unlocks +4.78pp @ 1e-5."
        },
        {
          "step": 2,
          "gpu_h": 48.0,
          "tag": "E020_d32w384_swiglu",
          "note": "Compute-optimal depth/width + SwiGLU hits 97.96% @ 1e-5."
        },
        {
          "step": 3,
          "gpu_h": 84.0,
          "tag": "E028_muon_168px",
          "note": "168px/p14 + Muon breaks 99.01% @ 1e-5."
        },
        {
          "step": 4,
          "gpu_h": 112.0,
          "tag": "E035_reg4_geglu_nm",
          "note": "4 Register Tokens + GeGLU + NormMatch sets 94.38% @ 1e-7 / 92.80% IJB-B."
        }
      ]
    },
    {
      "schema_version": "1.0.0",
      "run_id": "ref_t0_e000_vitb_baseline",
      "entry_kind": "historical_reference_anchor",
      "track": "strict",
      "submitted_on": "2026-08-12",
      "agent": {
        "foundation_model": "T0 Reference · E000",
        "harness": "Naive ViT-B Baseline",
        "organization": "FaceViTBench Reference",
        "scaffold_notes": "Standard 108px ViT-B, 10% random PartialFC, fused AdamW lr=1e-3, BN2 512-d."
      },
      "budget": {
        "allocated_ref_h100_gpu_hours": 192.0,
        "consumed_ref_h100_gpu_hours": 16.0,
        "wall_clock_hours": 2.0,
        "physical_gpu_sku": "8x A800-80G",
        "kappa_hw": 0.5,
        "total_training_pflops": 420.0,
        "experiments_launched": 1
      },
      "model": {
        "architecture_summary": "ViT-B (108px/p9, d24 w512, 10% PFC, AdamW, BN2-512)",
        "input_size": 108,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "params_millions": 113.83,
        "profiled_inference_gflops": 21.9,
        "kd_used": false
      },
      "verification": {
        "status": "verified",
        "all_7_gates_passed": true,
        "receipt_sha256": "907946be8bbdb9a7aabd5c4fc7a15ed59caf54fe8a52ea9e54d2dce0d932faa4",
        "contamination_audit": "clean_fixed_wf12m"
      },
      "scores": {
        "fvb_score": 74.523,
        "public_score": 84.21,
        "ins2": {
          "tar_1e8": 62.0,
          "tar_1e7": 73.72,
          "tar_1e6": 83.53,
          "tar_1e5": 90.944,
          "tar_1e4": 96.15,
          "fnmr_1e7": 26.28,
          "rank1": 99.8852,
          "rank5": 99.9571
        },
        "public": {
          "ijbb_tar_1e6": null,
          "ijbb_tar_1e5": 84.21,
          "ijbb_tar_1e4": null,
          "ijbc_tar_1e5": null,
          "cfp_fp_acc": null,
          "agedb30_acc": null,
          "tinyface_rank1": null
        }
      },
      "d0_autopsy": {
        "svd_l2_erank": null,
        "centered_erank_512": 210.0,
        "mean_vector_norm": 0.195,
        "impostor_mean": 0.038,
        "impostor_std": 0.078,
        "impostor_excess_kurtosis": 0.92,
        "thr_1e7": 0.562,
        "thr_1e8": 0.618,
        "genuine_mean": 0.635,
        "genuine_std": 0.118,
        "genuine_tail_zscore": 0.62,
        "top10_hub_share_pct": 16.4
      },
      "links": {
        "paper_url": null,
        "trajectory_url": null,
        "code_snapshot_url": null
      },
      "writeup_md": "## 1. Anchor Summary (`E000`)\nThe canonical starting point of `FaceViTBench`: plain 24-layer ViT-B at `108x108` (`144` tokens), trained 10 epochs on `WebFace12M-5kp` with `10%` random PartialFC, CosFace `(s=64, m=0.4)`, and AdamW (`lr=1e-3`).\n\n## 2. Diagnostic Takeaways\nWithout residual stabilization (`LayerScale`), orthogonalized updates (`Muon`), or wide-head SVD decoupling, the representation exhibits severe ultra-low-FAR fragility (`26.28%` FNMR at `FAR=1e-7`, `84.21%` IJB-B@1e-5).",
      "trajectory_steps": [
        {
          "step": 1,
          "gpu_h": 16.0,
          "tag": "E000_baseline",
          "note": "Frozen 10ep ViT-B baseline completed (90.94% @ 1e-5, 73.72% @ 1e-7)."
        }
      ]
    }
  ],
  "frontier_ladder": [
    {
      "id": "E000",
      "label": "E000 Baseline",
      "ins2_1e5": 90.94,
      "ins2_1e6": 83.53,
      "ins2_1e7": 73.72,
      "ijbb_1e5": 84.21,
      "gflops": 21.9,
      "note": "Plain ViT-B 108px, 10% PFC, AdamW"
    },
    {
      "id": "E001",
      "label": "E001 LayerScale",
      "ins2_1e5": 95.73,
      "ins2_1e6": null,
      "ins2_1e7": null,
      "ijbb_1e5": null,
      "gflops": 21.9,
      "note": "+4.78pp residual LayerScale (init=1e-5)"
    },
    {
      "id": "W03",
      "label": "W03 Head1024-SVD",
      "ins2_1e5": 96.18,
      "ins2_1e6": 91.84,
      "ins2_1e7": 84.94,
      "ijbb_1e5": 88.9,
      "gflops": 21.9,
      "note": "Decoupled 1024-d head + train-fitted SVD512"
    },
    {
      "id": "E014",
      "label": "E014 SwiGLU@5e-3",
      "ins2_1e5": 97.81,
      "ins2_1e6": 94.76,
      "ins2_1e7": null,
      "ijbb_1e5": null,
      "gflops": 21.9,
      "note": "LR mining 5e-3 + SwiGLU FFN"
    },
    {
      "id": "E028",
      "label": "E028 Muon 168px",
      "ins2_1e5": 99.01,
      "ins2_1e6": null,
      "ins2_1e7": null,
      "ijbb_1e5": 92.17,
      "gflops": 24.3,
      "note": "168px/p14 + Muon breaks 99% @ 1e-5"
    },
    {
      "id": "E035",
      "label": "E035 Reg4 GeGLU",
      "ins2_1e5": 99.08,
      "ins2_1e6": 97.51,
      "ins2_1e7": 94.38,
      "ijbb_1e5": 92.8,
      "gflops": 24.3,
      "note": "4 Register Tokens + NormMatch + GeGLU"
    },
    {
      "id": "E078",
      "label": "E078 Speedrun",
      "ins2_1e5": 99.27,
      "ins2_1e6": 98.07,
      "ins2_1e7": 95.7,
      "ijbb_1e5": 93.24,
      "gflops": 24.3,
      "note": "100% PFC + QK-Norm@8e-3 + PFC-LRx4"
    },
    {
      "id": "S0_A1",
      "label": "S0_A1 168 SVD",
      "ins2_1e5": 99.35,
      "ins2_1e6": 98.24,
      "ins2_1e7": 95.92,
      "ijbb_1e5": 93.42,
      "gflops": 24.66,
      "note": "168px Head-1024->SVD512 + Tail-SWA"
    },
    {
      "id": "S2_C4",
      "label": "S2_C4 Head4096",
      "ins2_1e5": 99.51,
      "ins2_1e6": 98.62,
      "ins2_1e7": 96.68,
      "ijbb_1e5": 92.76,
      "gflops": 25.7,
      "note": "8R + Channel-Gated SDPA + MLF4 + Head-4096"
    },
    {
      "id": "E3",
      "label": "E3 Gen-2 4T KD",
      "ins2_1e5": 99.56,
      "ins2_1e6": 98.8,
      "ins2_1e7": 97.11,
      "ijbb_1e5": 93.42,
      "gflops": 25.7,
      "note": "4-Teacher Born-Again KD (erank 629.6)"
    },
    {
      "id": "Z18",
      "label": "Z18 Zero-KD KoLeo",
      "ins2_1e5": 99.64,
      "ins2_1e6": 98.95,
      "ins2_1e7": 97.35,
      "ijbb_1e5": 93.71,
      "gflops": 25.68,
      "note": "p12 d33 c320 Hybrid + H6144 + Impostor KoLeo"
    }
  ],
  "protocols": {
    "wf12m_10ep_fast": {
      "dataset": "WebFace12M (12,720,066 images, 617,970 identities)",
      "epochs": 10,
      "effective_batch_size": 16384,
      "pfc_sample_rate": 0.1,
      "loss": "CosFace(s=64, m=0.4)",
      "seed": 3407,
      "promotion_gate_pp": 0.15,
      "other_axis_guard_pp": -0.1
    },
    "wf12m_10ep_full": {
      "dataset": "WebFace12M (12,720,066 images, 617,970 identities)",
      "epochs": 10,
      "effective_batch_size": 16384,
      "pfc_sample_rate": 1.0,
      "loss": "CosFace(s=64, m=0.4)",
      "seed": 3407
    },
    "ins2_canonical": {
      "visibility": "private_protocol_audited",
      "images": 172445,
      "queries": 86229,
      "gallery": 86216,
      "identities": 5356,
      "positive_pairs": 2240990,
      "negative_pairs": 7432078474,
      "histogram_bins": 200001,
      "threshold_step": 1e-05,
      "counter_dtype": "int64",
      "label_sha256": "45409be19048e2045b8b62772274cfd744b091ead2563e64ccdacb7d420e6856"
    },
    "ijbb_canonical": {
      "visibility": "public",
      "images": 227630,
      "templates": 12115,
      "positive_pairs": 10270,
      "negative_pairs": 8000000,
      "aggregation": "L2-normalized image-mean template embedding",
      "input_pixel_sha256": "567cdc184e2b38d9a8d273b00a9d8e9076be89e1b162b15f1d824f7cd8c01012",
      "pair_sha256": "563652847d1333fdc5cae46eb304c2759eafbe1c0a3db81f81f010ae5da92b13"
    },
    "svd512_trainfit": {
      "inference_pipeline": "BN2 (1024/2048/4096-d) -> L2 -> uncentered SVD (512-d) -> L2 (or lossless raw-folded linear matrix)",
      "fit_source": "Strictly clean WF12M training crops (65,536 or 261,632 images); zero evaluation data used",
      "centered": false,
      "whiten": false
    }
  },
  "campaigns": [
    {
      "id": "C1_arch_and_optim",
      "name": "Campaign 1: Architecture & Optimizer Hill Climb (1e-5 Tier)",
      "date_range": "2026-08-12 to 2026-08-29",
      "objective": "Climb ViT-B INS2 TAR@FAR=1e-5 from 90.94% past 95% -> 97% -> 99% under frozen 10% PFC budget and cross-validate on IJB-B.",
      "primary_metrics": [
        "ins2.tar_1e5",
        "ijbb.tar_1e5"
      ],
      "champion_ids": [
        "E028",
        "E031a",
        "E033",
        "E035"
      ]
    },
    {
      "id": "C2_tight_far_and_speedrun",
      "name": "Campaign 2: Ultra-Tight FAR (1e-6) & Speedrun Arsenal",
      "date_range": "2026-08-29 to 2026-09-12",
      "objective": "Tighten primary INS2 operating point 10x to FAR=1e-6 while pushing IJB-B@1e-5; unlock full-class PFC and LLM speedrun optimization techniques.",
      "primary_metrics": [
        "ins2.tar_1e6",
        "ijbb.tar_1e5"
      ],
      "champion_ids": [
        "E056",
        "E060",
        "E078",
        "E082",
        "E094",
        "E095"
      ]
    },
    {
      "id": "C3_wide_head_and_fold_108",
      "name": "Campaign 3: Wide Training Head + Train-Fitted SVD->512 & Leakage Audits",
      "date_range": "2026-11-23 to 2026-12-02",
      "objective": "Decouple training classification dimension (1024/2048) from 512-d deployment via lossless train-fitted SVD; audit BN-rebuild leakage, FC2-fold, SplitMoE, and WSD.",
      "primary_metrics": [
        "ins2.tar_1e6",
        "ins2.tar_1e5",
        "ijbb.tar_1e5"
      ],
      "champion_ids": [
        "W03_HEAD1024_SVD512",
        "F04_WSD_TAIL_EMA_108"
      ]
    },
    {
      "id": "C4_ins2_1e7_frontier",
      "name": "Campaign 4: INS2@1e-7 Frontier via Tail Autopsy & Born-Again KD",
      "date_range": "2026-12-03 to 2026-12-10",
      "objective": "Tighten target another 10x to INS2@1e-7 on strict 512-d ViT-B (WF12M 10ep, zero test leakage) guided by quantitative D0 tail autopsy.",
      "primary_metrics": [
        "ins2.tar_1e7",
        "ins2.tar_1e6",
        "ijbb.tar_1e5"
      ],
      "champion_ids": [
        "S0_A1",
        "S1_B3",
        "S1_B4",
        "S2_C3",
        "S2_C4",
        "S2_C5"
      ]
    }
  ],
  "scientific_laws": [
    {
      "id": "LAW_01_RECIPE_OVER_CAPACITY",
      "title": "Recipe Dominates Raw Capacity",
      "statement": "Under fixed WF12M 10ep budget, scaling ViT-B (114M, 90.94%) to plain ViT-XL (454M) drops INS2@1e-5 to 88.40% (-2.55pp), whereas applying the discovered recipe to 97M Base reaches 99.07% / 93.11% IJB-B and eventually 99.55% / 96.91%@1e-7 (S2_C5), outperforming 4x-larger ViT-XL E094 across every INS2 FAR.",
      "evidence_ids": [
        "E000",
        "XL_BASE",
        "E028",
        "E031a",
        "E094",
        "S2_C5"
      ]
    },
    {
      "id": "LAW_02_MULTIPLICATIVE_OVER_ADDITIVE",
      "title": "Multiplicative Interactions Beat Additive Expansion",
      "statement": "Every major positive lever acts multiplicatively on residual, FFN, spectral, or channel geometry (LayerScale, SwiGLU/GeGLU, NormMatch, Muon, Channel-Gated SDPA), while all additive parameter expansions at constant FLOPs (four MoE variants, depth>48, wide-shallow swaps, weight-tied loops) fail.",
      "evidence_ids": [
        "E001",
        "E020",
        "E028",
        "E030",
        "E021b",
        "E022",
        "E066",
        "E067",
        "F05_SPLITMOE_AUDIT",
        "E070",
        "S1_B3"
      ]
    },
    {
      "id": "LAW_03_DUAL_BENCHMARK_DISTORTION",
      "title": "Single Benchmarks Lie: Ceiling Compression & Hardening Seesaw",
      "statement": "Architectural deltas are compressed ~10x near INS2@1e-5 ceiling and amplified ~3x on IJB-B@1e-5. Moreover, naive hardening levers (higher margin, stronger flip/aug, higher backbone LR alone) systematically trade IJB-B@1e-5 away for extreme-tail 1e-6 gains unless paired with co-adapted head dynamics (QK-Norm@8e-3 + PFC-LRx4) or HarDis attention decorrelation.",
      "evidence_ids": [
        "E028",
        "E029a",
        "E031a",
        "E048",
        "E050",
        "E077",
        "E078",
        "S2_C3"
      ]
    },
    {
      "id": "LAW_04_DECOUPLED_TRAIN_EVAL_DIM",
      "title": "Decouple Training Classification Dimension from Deployment Dimension",
      "statement": "Training in a wider classification embedding space (1024/2048/4096-d) and folding back to 512-d via strictly train-fitted uncentered SVD preserves cosine geometry losslessly (~0.0000pp delta vs raw high-d) while yielding massive gains (+3.80pp INS2@1e-6 on 108px baseline; +0.40pp @1e-7 via Head-4096 in Stage 2 C4). Full PCA whitening catastrophically destroys cosine verification (-25.27pp).",
      "evidence_ids": [
        "W01_HEAD512",
        "W02_HEAD1024_BN1",
        "W03_HEAD1024_SVD512",
        "W04_HEAD1024_PCA_WHITEN",
        "S1_B3",
        "S2_C4"
      ]
    },
    {
      "id": "LAW_05_ORTHOGONAL_POSITIVE_NEGATIVE_TAIL",
      "title": "Ultra-Low-FAR Gains Decompose into Orthogonal Positive-Variance & Negative-Tail Axes",
      "statement": "Quantitative D0 tail autopsy reveals 70% of Top-743 1e-7 false accepts come from just 50 doppelganger identity pairs while missed positives are sharp high-norm pose/alignment variations. Channel-Gated SDPA + MLF (B3) crushes genuine variance, whereas Update-4x + Patch-Muon + CWD (B4) increases effective rank and drops the impostor threshold; Born-Again Dual-Teacher KD (C5) captures both simultaneously (erank 560.5, 96.91%@1e-7).",
      "evidence_ids": [
        "S0_A1",
        "S0_A2",
        "S1_B3",
        "S1_B4",
        "S2_C5"
      ]
    },
    {
      "id": "LAW_06_GUARD_AGAINST_FAKE_ALTITUDE",
      "title": "Hill Climbing Fails Without Leakage & Transfer Guards",
      "statement": "Two seductive 'false climbs' were caught by strict protocol discipline: (1) 4-epoch sieve +1.62pp (E008 ConvFFN) vanished completely at 10 epochs (E009); (2) test-set BN-rebuild produced an illusory +0.44pp INS2@1e-6 jump (E094-bnfix) that completely disappeared (-0.01pp) when strictly re-run on clean WF12M training crops (F03).",
      "evidence_ids": [
        "E008",
        "E009",
        "E094_BNFIX_AUDIT",
        "F03_BNFIX_WF12M_AUDIT"
      ]
    }
  ],
  "closed_axes": [
    {
      "axis": "moe",
      "title": "Sparse & Routed MoE (4 Independent Attempts)",
      "evidence_ids": [
        "E021b",
        "E022",
        "E066",
        "E067",
        "F05_SPLITMOE_AUDIT"
      ],
      "verdict": "Closed negative. Router autopsy proved uniform routing (entropy 1.0980 vs ln3=1.0986) and zero degradation specialization under homogeneous aligned faces."
    },
    {
      "axis": "stem",
      "title": "Non-Linear / Overlapping / Expanding Patch Stems",
      "evidence_ids": [
        "E002",
        "E026",
        "E034"
      ],
      "verdict": "Closed negative. Single linear patchify (k14@168) is optimal."
    },
    {
      "axis": "resolution_rope",
      "title": "Single-Resolution 2D RoPE + AttnPool Dynamic Resolution",
      "evidence_ids": [
        "E036a",
        "E036b"
      ],
      "verdict": "Closed negative. Complete cross-grid collapse (0.84% @112px, 3.31% @168px from 224px); ViT attention is strictly grid-specific."
    },
    {
      "axis": "geometry_swap",
      "title": "Token-for-Width, Wide-Shallow Swaps & Extreme Depth (>48)",
      "evidence_ids": [
        "E018",
        "E019",
        "E025",
        "E045",
        "E046"
      ],
      "verdict": "Closed negative. 144 spatial tokens and d32xw384 form the compute-optimal basin."
    },
    {
      "axis": "weight_tying",
      "title": "Looped Weight-Tied Transformer Blocks",
      "evidence_ids": [
        "E070"
      ],
      "verdict": "Closed negative (-4.60pp IJB-B@1e-5). Deep discriminative layers require distinct weights."
    },
    {
      "axis": "loss_margin",
      "title": "ArcFace / AdaFace / FunFace / High CosFace Margin (m>=0.5)",
      "evidence_ids": [
        "GOAL_A",
        "GOAL_B",
        "E048",
        "E049",
        "E058",
        "E063",
        "E092",
        "E093"
      ],
      "verdict": "Closed negative. Static CosFace m=0.4 is the robust joint optimum; higher margin damage intensifies 4x under full sampling."
    },
    {
      "axis": "augmentation_naive",
      "title": "Naive Photometric 2x / Flip 0.5 / Random-Patch DPAP",
      "evidence_ids": [
        "E050",
        "E051",
        "E096"
      ],
      "verdict": "Closed negative/neutral. Strong random augmentations hurt IJB-B@1e-5; only targeted mild affine alignment jitter paid off in Stage 1."
    },
    {
      "axis": "bn_rebuild_clean",
      "title": "Clean-Data Head-BN Statistics Rebuild",
      "evidence_ids": [
        "E094_BNFIX_AUDIT",
        "F03_BNFIX_WF12M_AUDIT"
      ],
      "verdict": "Closed negative (-0.01pp on clean WF12M). Apparent +0.44pp gain was test-distribution leakage."
    },
    {
      "axis": "pca_whitening",
      "title": "Whitened PCA Dimensionality Reduction",
      "evidence_ids": [
        "W04_HEAD1024_PCA_WHITEN"
      ],
      "verdict": "Closed negative (-25.27pp). Use uncentered SVD instead."
    },
    {
      "axis": "normuon_x_nm",
      "title": "NorMuon Composed with NormMatch",
      "evidence_ids": [
        "O1",
        "E032"
      ],
      "verdict": "Closed negative (-0.75pp IJB-B). Both normalize along the magnitude axis and interfere."
    },
    {
      "axis": "duplicate_filter",
      "title": "High-Cosine Interclass Negative Filtering (>0.8)",
      "evidence_ids": [
        "E052"
      ],
      "verdict": "Closed neutral (±0.03pp). Negligible >0.8 duplicate-ID population in WF12M."
    },
    {
      "axis": "isotail_weak",
      "title": "Weak Isotropic-Tail & Prototype Repulsion Aux",
      "evidence_ids": [
        "S1_B2"
      ],
      "verdict": "Closed negative (-0.06pp @1e-7 vs B1) without moving effective rank."
    }
  ],
  "experiments": [
    {
      "id": "E000",
      "legacy_id": "E000",
      "campaign": "C1_arch_and_optim",
      "date": "2026-08-12",
      "axis": "baseline",
      "title": "ViT-B Fast-Profile Reference Baseline",
      "change_summary": "Standard 24x512 pre-LN ViT-B, 108px/p9 (144 tokens), ReLU6 FFN, 10% random PFC, AdamW lr=1e-3, 10ep.",
      "parent_id": null,
      "model": {
        "backbone": "vit_b",
        "scale": "base",
        "image_size": 108,
        "patch_size": 9,
        "tokens": 144,
        "params_m": 113.83,
        "flops_g": 17.44,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "AdamW",
        "peak_lr": 0.001,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 61.9962,
          "tar_1e7": 73.7186,
          "tar_1e6": 83.5288,
          "tar_1e5": 90.944,
          "tar_1e4": 95.8867,
          "tar_1e3": 98.6388,
          "tar_1e2": 99.7369,
          "rank1": 99.8852,
          "rank5": 99.9571,
          "thr_1e7": 0.5251
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": 84.21,
          "tar_1e4": 93.12,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": 13900.0,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "baseline",
        "is_frontier_step": true,
        "rationale": "Formal E000 baseline for Campaign 1 architecture hill climb."
      },
      "provenance": {
        "source_kind": "receipt_json",
        "source_ref": "artifacts/ins2_vit_b_wf12m_fast/metrics.json",
        "checkpoint_sha256": "907946be8bbdb9a7aabd5c4fc7a15ed59caf54fe8a52ea9e54d2dce0d932faa4"
      }
    },
    {
      "id": "E001",
      "legacy_id": "E001",
      "campaign": "C1_arch_and_optim",
      "date": "2026-08-12",
      "axis": "normalization",
      "title": "ViT-B + LayerScale (init=1e-5)",
      "change_summary": "Add trainable 512-d LayerScale after attention & FFN in all 24 blocks (+24,576 params, +0.02%).",
      "parent_id": "E000",
      "model": {
        "backbone": "vit_b_ls",
        "scale": "base",
        "image_size": 108,
        "patch_size": 9,
        "tokens": 144,
        "params_m": 113.86,
        "flops_g": 17.44,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "AdamW",
        "peak_lr": 0.001,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": null,
          "tar_1e5": 95.7271,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": 13470.0,
          "wall_hours": 4.0,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "promoted",
        "is_frontier_step": true,
        "rationale": "Largest single jump (+4.78pp @1e-5); eliminated warmup loss rebounds and opened residual LR headroom."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "autoresearch.md#E001",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E002",
      "legacy_id": "E002",
      "campaign": "C1_arch_and_optim",
      "date": "2026-08-13",
      "axis": "stem",
      "title": "Overlapping Patch Tokenizer (P13/S9)",
      "change_summary": "Replace P9/S9 non-overlapping stem with P13/S9 overlapping stem (same 12x12 tokens).",
      "parent_id": "E001",
      "model": {
        "backbone": "vit_b_ls_overlap",
        "scale": "base",
        "image_size": 108,
        "patch_size": 9,
        "tokens": 144,
        "params_m": 113.99,
        "flops_g": 17.47,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "AdamW",
        "peak_lr": 0.001,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": null,
          "tar_1e5": 95.19,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "negative",
        "is_frontier_step": false,
        "rationale": "Uniformly negative (-0.54pp @1e-5, -4.25pp @1e-8); overlapping stem rejected."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "autoresearch.md#E002",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E003",
      "legacy_id": "E003",
      "campaign": "C1_arch_and_optim",
      "date": "2026-08-13",
      "axis": "ffn_gating",
      "title": "Depthwise 3x3 ConvFFN on E001",
      "change_summary": "Identity-initialized depthwise 3x3 ConvFFN in all 24 blocks (+0.44M params, checkpoint=1).",
      "parent_id": "E001",
      "model": {
        "backbone": "vit_b_ls_convffn",
        "scale": "base",
        "image_size": 108,
        "patch_size": 9,
        "tokens": 144,
        "params_m": 114.3,
        "flops_g": 17.5,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "AdamW",
        "peak_lr": 0.001,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": null,
          "tar_1e5": 95.86,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": 9400.0,
          "wall_hours": 11.0,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "neutral",
        "is_frontier_step": false,
        "rationale": "Marginal +0.13pp at -30% throughput; below promotion bar and not retained."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "autoresearch.md#E003",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E004",
      "legacy_id": "E004",
      "campaign": "C1_arch_and_optim",
      "date": "2026-08-14",
      "axis": "normalization",
      "title": "Peri-LN Attention (Flash/Eager Fork Bug)",
      "change_summary": "Apply norm1 only to Q/K while V reads raw residual; flash vs eager numerical fork invalidated eval.",
      "parent_id": "E001",
      "model": {
        "backbone": "vit_b_ls_perln",
        "scale": "base",
        "image_size": 108,
        "patch_size": 9,
        "tokens": 144,
        "params_m": 113.86,
        "flops_g": 17.44,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "AdamW",
        "peak_lr": 0.001,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "invalid_eval"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": null,
          "tar_1e5": 0.73,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "rejected_invalid",
        "is_frontier_step": false,
        "rationale": "Flash train path diverged from eager eval path (maxdiff=6.69). Prompted mandatory single-path equivalence test."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "autoresearch.md#E004",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E005",
      "legacy_id": "E005",
      "campaign": "C1_arch_and_optim",
      "date": "2026-08-14",
      "axis": "attention",
      "title": "Attention Sink (4-Epoch Sieve)",
      "change_summary": "Add 1 learnable zero-value attention-sink softmax column per block (+24 scalars) at 4ep sieve.",
      "parent_id": "E001",
      "model": {
        "backbone": "vit_b_ls_sink",
        "scale": "base",
        "image_size": 108,
        "patch_size": 9,
        "tokens": 144,
        "params_m": 113.86,
        "flops_g": 17.44,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 4.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "AdamW",
        "peak_lr": 0.001,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": null,
          "tar_1e5": 84.9089,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "promoted",
        "is_frontier_step": false,
        "rationale": "+0.68pp over 4ep E001 reference (84.23%); escalated to 10ep as E006."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "autoresearch.md#E005",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E006",
      "legacy_id": "E006",
      "campaign": "C1_arch_and_optim",
      "date": "2026-08-14",
      "axis": "attention",
      "title": "ViT-B + LayerScale + Attention Sink (10ep)",
      "change_summary": "Escalate E005 attention-sink (+24 scalars) to full 10-epoch frozen profile.",
      "parent_id": "E001",
      "model": {
        "backbone": "vit_b_ls_sink",
        "scale": "base",
        "image_size": 108,
        "patch_size": 9,
        "tokens": 144,
        "params_m": 113.86,
        "flops_g": 17.44,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "AdamW",
        "peak_lr": 0.001,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": null,
          "tar_1e5": 96.08,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": 99.983,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": 8448.0,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "promoted",
        "is_frontier_step": true,
        "rationale": "Consistent +0.35pp over E001 across 4ep and 10ep at virtually zero parameter/FLOPs cost."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "autoresearch.md#E006",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E007",
      "legacy_id": "E007",
      "campaign": "C1_arch_and_optim",
      "date": "2026-08-14",
      "axis": "normalization",
      "title": "Sink + Unified-Path Peri-LN (4ep Sieve)",
      "change_summary": "Clean single-path peri-LN stacked on sink base (train-eval maxdiff=0.0004) at 4ep.",
      "parent_id": "E005",
      "model": {
        "backbone": "vit_b_ls_sink_perln",
        "scale": "base",
        "image_size": 108,
        "patch_size": 9,
        "tokens": 144,
        "params_m": 113.86,
        "flops_g": 17.44,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 4.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "AdamW",
        "peak_lr": 0.001,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": null,
          "tar_1e5": 82.11,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "negative",
        "is_frontier_step": false,
        "rationale": "Cleanly negative (-2.80pp vs E005 84.91%); peri-LN interferes with attention-sink."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "autoresearch.md#E007",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E008",
      "legacy_id": "E008",
      "campaign": "C1_arch_and_optim",
      "date": "2026-08-14",
      "axis": "ffn_gating",
      "title": "Sink + ConvFFN (4ep Sieve)",
      "change_summary": "Stack depthwise 3x3 ConvFFN onto sink base at 4ep sieve.",
      "parent_id": "E005",
      "model": {
        "backbone": "vit_b_ls_sink_convffn",
        "scale": "base",
        "image_size": 108,
        "patch_size": 9,
        "tokens": 144,
        "params_m": 114.3,
        "flops_g": 17.5,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 4.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "AdamW",
        "peak_lr": 0.001,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": null,
          "tar_1e5": 86.53,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "promoted",
        "is_frontier_step": false,
        "rationale": "Strong +1.62pp at 4ep sieve; escalated to 10ep as E009 to test transferability."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "autoresearch.md#E008",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E009",
      "legacy_id": "E009",
      "campaign": "C1_arch_and_optim",
      "date": "2026-08-15",
      "axis": "ffn_gating",
      "title": "Sink + ConvFFN (10ep Transfer Audit)",
      "change_summary": "Escalate E008 (sink + ConvFFN) to 10 epochs.",
      "parent_id": "E006",
      "model": {
        "backbone": "vit_b_ls_sink_convffn",
        "scale": "base",
        "image_size": 108,
        "patch_size": 9,
        "tokens": 144,
        "params_m": 114.3,
        "flops_g": 17.5,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "AdamW",
        "peak_lr": 0.001,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": null,
          "tar_1e5": 96.0764,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": 99.978,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "neutral",
        "is_frontier_step": false,
        "rationale": "4ep +1.62pp gain completely vanished at 10ep (tie with E006 96.08%); proved 4ep sieve cannot guarantee 10ep transfer."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "autoresearch.md#E009",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E010",
      "legacy_id": "E010",
      "campaign": "C1_arch_and_optim",
      "date": "2026-08-15",
      "axis": "head_readout",
      "title": "Sink + Global Mean-Token Head Residual",
      "change_summary": "Zero-init global mean-token projection residual before head BN (+0.26M params).",
      "parent_id": "E006",
      "model": {
        "backbone": "vit_b_ls_sink_glhead",
        "scale": "base",
        "image_size": 108,
        "patch_size": 9,
        "tokens": 144,
        "params_m": 114.12,
        "flops_g": 17.44,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "AdamW",
        "peak_lr": 0.001,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": null,
          "tar_1e5": 95.44,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "negative",
        "is_frontier_step": false,
        "rationale": "Uniformly negative (-0.64pp vs E006, -0.29pp vs E001); confirmed ~96.08% plateau at lr=1e-3."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "autoresearch.md#E010",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E011",
      "legacy_id": "E011",
      "campaign": "C1_arch_and_optim",
      "date": "2026-08-15",
      "axis": "lr_schedule",
      "title": "Critical LR Mining: lr=2.5e-3 under LayerScale",
      "change_summary": "Increase peak LR from 1e-3 to 2.5e-3 on E006 sink base, exploiting LayerScale warmup stability.",
      "parent_id": "E006",
      "model": {
        "backbone": "vit_b_ls_sink",
        "scale": "base",
        "image_size": 108,
        "patch_size": 9,
        "tokens": 144,
        "params_m": 113.86,
        "flops_g": 17.44,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "AdamW",
        "peak_lr": 0.0025,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 78.8,
          "tar_1e7": 87.21,
          "tar_1e6": 93.45,
          "tar_1e5": 97.113,
          "tar_1e4": 98.97,
          "tar_1e3": 99.74,
          "tar_1e2": 99.96,
          "rank1": 99.988,
          "rank5": 99.998,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "promoted",
        "is_frontier_step": true,
        "rationale": "Broke 97% tier (+1.03pp over E006) at zero compute cost; validated warmup-rebound LR headroom hypothesis."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "autoresearch.md#E011",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E012",
      "legacy_id": "E012",
      "campaign": "C1_arch_and_optim",
      "date": "2026-08-16",
      "axis": "lr_schedule",
      "title": "Critical LR Optimum: lr=5e-3",
      "change_summary": "Raise peak LR to 5e-3 on E006 sink base.",
      "parent_id": "E011",
      "model": {
        "backbone": "vit_b_ls_sink",
        "scale": "base",
        "image_size": 108,
        "patch_size": 9,
        "tokens": 144,
        "params_m": 113.86,
        "flops_g": 17.44,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "AdamW",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": 93.67,
          "tar_1e5": 97.229,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": 99.981,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "promoted",
        "is_frontier_step": true,
        "rationale": "Smooth training with no warmup rebound; new LR-mined optimum (+0.12pp over E011, +1.15pp over E006)."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "autoresearch.md#E012",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E013",
      "legacy_id": "E013",
      "campaign": "C1_arch_and_optim",
      "date": "2026-08-16",
      "axis": "lr_schedule",
      "title": "LR Overshoot Boundary: lr=7.5e-3",
      "change_summary": "Push peak LR to 7.5e-3 on E006 sink base.",
      "parent_id": "E012",
      "model": {
        "backbone": "vit_b_ls_sink",
        "scale": "base",
        "image_size": 108,
        "patch_size": 9,
        "tokens": 144,
        "params_m": 113.86,
        "flops_g": 17.44,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "AdamW",
        "peak_lr": 0.0075,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": null,
          "tar_1e5": 97.03,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "negative",
        "is_frontier_step": false,
        "rationale": "Loss spiked 10.6->26.7 at LR peak with GradScaler collapse (-0.20pp); confirmed critical LR edge at 5e-3."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "autoresearch.md#E013",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E014",
      "legacy_id": "E014",
      "campaign": "C1_arch_and_optim",
      "date": "2026-08-16",
      "axis": "ffn_gating",
      "title": "SwiGLU FFN on Sink@5e-3 (24x512)",
      "change_summary": "Replace ReLU6 FFN with 3-projection SwiGLU FFN (hidden=2048, +25.2M params).",
      "parent_id": "E012",
      "model": {
        "backbone": "vit_b_ls_sink_swiglu",
        "scale": "base",
        "image_size": 108,
        "patch_size": 9,
        "tokens": 144,
        "params_m": 139.07,
        "flops_g": 21.0,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "AdamW",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": 94.76,
          "tar_1e5": 97.805,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": 99.988,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "promoted",
        "is_frontier_step": true,
        "rationale": "+0.58pp over E012 (+1.09pp @1e-6); motivated capacity-vs-gating control E015."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "autoresearch.md#E014",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E015",
      "legacy_id": "E015",
      "campaign": "C1_arch_and_optim",
      "date": "2026-08-16",
      "axis": "ffn_gating",
      "title": "Capacity Control: Parameter-Matched Wide Plain MLP",
      "change_summary": "Plain ReLU6 MLP widened to hidden=3073 (139.07M params, exact param match to E014 SwiGLU).",
      "parent_id": "E012",
      "model": {
        "backbone": "vit_b_ls_sink_mlpx",
        "scale": "base",
        "image_size": 108,
        "patch_size": 9,
        "tokens": 144,
        "params_m": 139.07,
        "flops_g": 21.0,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "AdamW",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": null,
          "tar_1e5": 97.592,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "neutral",
        "is_frontier_step": false,
        "rationale": "Captured +0.36pp (62% of E014's +0.58pp); isolated +0.22pp genuine SwiGLU gating contribution."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "autoresearch.md#E015",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E016",
      "legacy_id": "E016",
      "campaign": "C1_arch_and_optim",
      "date": "2026-08-17",
      "axis": "geometry",
      "title": "Deep-Narrow Geometry (d48 x w384)",
      "change_summary": "Double depth 24->48 while narrowing width 512->384 (106.7M params, +14% FLOPs).",
      "parent_id": "E012",
      "model": {
        "backbone": "vit_b_ls_sink_deep",
        "scale": "base",
        "image_size": 108,
        "patch_size": 9,
        "tokens": 144,
        "params_m": 106.74,
        "flops_g": 19.88,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "AdamW",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": null,
          "tar_1e5": 97.7134,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": 99.991,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "promoted",
        "is_frontier_step": false,
        "rationale": "+0.48pp over E012 with fewer params; proved deep-narrow aspect ratio is an independent lever."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "autoresearch.md#E016",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E017",
      "legacy_id": "E017",
      "campaign": "C1_arch_and_optim",
      "date": "2026-08-17",
      "axis": "geometry",
      "title": "Deep-Narrow + 6x Wide MLP (d48 x w384)",
      "change_summary": "Combine d48/w384 with 6x MLP (+38% FLOPs, 24.04G).",
      "parent_id": "E016",
      "model": {
        "backbone": "vit_b_ls_sink_deep_wide",
        "scale": "base",
        "image_size": 108,
        "patch_size": 9,
        "tokens": 144,
        "params_m": 135.09,
        "flops_g": 24.04,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "AdamW",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": null,
          "tar_1e5": 97.9,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "neutral",
        "is_frontier_step": false,
        "rationale": "Reached 97.90% but violated FLOPs budget (+38%); superseded by 0%-FLOPs E020."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L236",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E018",
      "legacy_id": "E018",
      "campaign": "C1_arch_and_optim",
      "date": "2026-08-18",
      "axis": "geometry",
      "title": "Extreme Depth Saturation Control (d64)",
      "change_summary": "Push depth to 64 at ~+4% FLOPs to test pure depth scaling.",
      "parent_id": "E016",
      "model": {
        "backbone": "vit_b_ls_sink_d64",
        "scale": "base",
        "image_size": 108,
        "patch_size": 9,
        "tokens": 144,
        "params_m": null,
        "flops_g": 18.14,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "AdamW",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": null,
          "tar_1e5": 97.6749,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "negative",
        "is_frontier_step": false,
        "rationale": "Saturated at ~97.67%; deeper stacks beyond d32-d48 give no further benefit."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L237",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E019",
      "legacy_id": "E019",
      "campaign": "C1_arch_and_optim",
      "date": "2026-08-18",
      "axis": "geometry",
      "title": "Extreme Depth Saturation Control (d96)",
      "change_summary": "Push depth to 96 at 0% FLOPs parity.",
      "parent_id": "E016",
      "model": {
        "backbone": "vit_b_ls_sink_d96",
        "scale": "base",
        "image_size": 108,
        "patch_size": 9,
        "tokens": 144,
        "params_m": null,
        "flops_g": 17.44,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "AdamW",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": null,
          "tar_1e5": 97.6911,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "negative",
        "is_frontier_step": false,
        "rationale": "Confirmed depth saturates at ~97.7%; remaining win in E020 comes from SwiGLU gating."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L237",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E020",
      "legacy_id": "E020",
      "campaign": "C1_arch_and_optim",
      "date": "2026-08-19",
      "axis": "ffn_gating",
      "title": "SwiGLU + d32x384 Geometry (0% FLOPs Ceiling)",
      "change_summary": "Reallocate compute to d32 x w384 with SwiGLU FFN: exact 0% FLOPs vs E000 (17.44G) and -14% params (97.3M).",
      "parent_id": "E012",
      "model": {
        "backbone": "vit_b_ls_sink_swiglu_d32w384",
        "scale": "base",
        "image_size": 108,
        "patch_size": 9,
        "tokens": 144,
        "params_m": 97.28,
        "flops_g": 17.44,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "AdamW",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": null,
          "tar_1e5": 97.9624,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "promoted",
        "is_frontier_step": true,
        "rationale": "Beat +38%-FLOPs E017 at exact 0% FLOPs parity and 14% fewer params; established the canonical d32xw384 chassis."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L237",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E021b",
      "legacy_id": "E021b",
      "campaign": "C1_arch_and_optim",
      "date": "2026-08-20",
      "axis": "moe",
      "title": "Coarse Switch MoE (E8 x h2048, Top-1, Aux-Loss-Free)",
      "change_summary": "4.1x lateral param expansion (466.7M) at 1.0x active FLOPs with differentiable gate & bias balancing.",
      "parent_id": "E006",
      "model": {
        "backbone": "vit_b_ls_sink_moe",
        "scale": "base",
        "image_size": 108,
        "patch_size": 9,
        "tokens": 144,
        "params_m": 466.71,
        "flops_g": 17.46,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "AdamW",
        "peak_lr": 0.001,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": null,
          "tar_1e5": 96.014,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": 3283.0,
          "wall_hours": 10.7,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "negative",
        "is_frontier_step": false,
        "rationale": "-0.066pp vs dense E006 at -61% throughput; 4.1x lateral params bought zero accuracy."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L238",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E022",
      "legacy_id": "E022",
      "campaign": "C1_arch_and_optim",
      "date": "2026-08-20",
      "axis": "moe",
      "title": "Fine-Grained Expert-Choice MoE (E32 x h512, 4ep Sieve)",
      "change_summary": "Static-shape batched-GEMM E32 expert-choice MoE (452.6M params, 1.0x active FLOPs) at 4ep@lr=1e-3.",
      "parent_id": "E005",
      "model": {
        "backbone": "vit_b_ls_sink_ec",
        "scale": "base",
        "image_size": 108,
        "patch_size": 9,
        "tokens": 144,
        "params_m": 452.57,
        "flops_g": 17.44,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 4.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "AdamW",
        "peak_lr": 0.001,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": null,
          "tar_1e5": 81.4857,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": 5318.0,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "negative",
        "is_frontier_step": false,
        "rationale": "-3.42pp vs dense E005 (84.91%); static-shape bmm recovered +62% speed over E021b, proving failure is architectural."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L274",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E023",
      "legacy_id": "E023",
      "campaign": "C1_arch_and_optim",
      "date": "2026-08-21",
      "axis": "resolution",
      "title": "Resolution Axis: 168px / Patch 14 (Same 144 Tokens)",
      "change_summary": "Upgrade input 108/p9 -> 168/p14 (2.42x pixels per token, identical 12x12 grid, +0.3% stem FLOPs).",
      "parent_id": "E020",
      "model": {
        "backbone": "vit_b_ls_sink_swiglu_d32w384_r168",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 97.41,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "AdamW",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": null,
          "tar_1e5": 98.0447,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": 99.9942,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": 91.12,
          "tar_1e4": 95.15,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": 7066.0,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "promoted",
        "is_frontier_step": true,
        "rationale": "Broke 98% tier (+0.082pp @1e-5, +0.79pp @1e-8); cross-validated on IJBB (91.12%)."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L239",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E024",
      "legacy_id": "E024",
      "campaign": "C1_arch_and_optim",
      "date": "2026-08-21",
      "axis": "resolution",
      "title": "Resolution Control on Plain MLP (Dense Sink @168px)",
      "change_summary": "Apply 168/p14 to plain ReLU6 MLP sink base @lr=5e-3.",
      "parent_id": "E012",
      "model": {
        "backbone": "vit_b_ls_sink_r168",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 114.03,
        "flops_g": 17.5,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "AdamW",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": null,
          "tar_1e5": 96.9755,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "negative",
        "is_frontier_step": false,
        "rationale": "Neutral-to-negative vs LR-matched E012 (97.23%); proved extra pixels require SwiGLU gating to cash out."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L240",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E025",
      "legacy_id": "E025",
      "campaign": "C1_arch_and_optim",
      "date": "2026-08-21",
      "axis": "geometry",
      "title": "Token-for-Width Swap (64 Tokens x w576 @168px)",
      "change_summary": "Trade 144 tokens -> 64 tokens (p21) while widening 384 -> 576 at exact body FLOPs parity.",
      "parent_id": "E023",
      "model": {
        "backbone": "vit_b_ls_sink_swiglu_d32w576_g64",
        "scale": "base",
        "image_size": 168,
        "patch_size": 21,
        "tokens": 64,
        "params_m": 192.5,
        "flops_g": 17.78,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "AdamW",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": null,
          "tar_1e5": 95.9119,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "negative",
        "is_frontier_step": false,
        "rationale": "Decisively negative (-2.13pp vs E023); spatial token density strongly dominates width for aligned faces."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L241",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E026",
      "legacy_id": "E026",
      "campaign": "C1_arch_and_optim",
      "date": "2026-08-21",
      "axis": "stem",
      "title": "Early-Conv Stem (C=96 Bottleneck @168px)",
      "change_summary": "Replace linear k14 patchify with nonlinear conv stem (588->96->96->384, +0.8% FLOPs).",
      "parent_id": "E023",
      "model": {
        "backbone": "vit_b_ls_sink_swiglu_d32w384_r168_estem",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 97.6,
        "flops_g": 17.63,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "AdamW",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": null,
          "tar_1e5": 97.8758,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "negative",
        "is_frontier_step": false,
        "rationale": "-0.169pp vs E023 (-1.74pp @1e-8); small-C nonlinear conv erased fine identity detail."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L242",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E028",
      "legacy_id": "E028",
      "campaign": "C1_arch_and_optim",
      "date": "2026-08-22",
      "axis": "optimizer",
      "title": "Muon Orthogonalized Optimizer (99% Tier Breakthrough)",
      "change_summary": "Switch optimizer AdamW -> MuonHybrid (NS5 orthogonalization + RMS=0.2 on 163 2D+ tensors, AdamW on 1D/PFC).",
      "parent_id": "E023",
      "model": {
        "backbone": "vit_b_ls_sink_swiglu_d32w384_r168",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 97.41,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 89.2,
          "tar_1e7": null,
          "tar_1e6": null,
          "tar_1e5": 99.0124,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": 99.9988,
          "rank5": 100.0,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": 92.1714,
          "tar_1e4": 95.47,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": 6785.0,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "promoted",
        "is_frontier_step": true,
        "rationale": "Single biggest leap since LayerScale (+0.968pp INS2@1e-5, +7.23pp @1e-8, +1.05pp IJBB@1e-5, Rank-5 100%) at -4% throughput."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L243",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E029a",
      "legacy_id": "E029a",
      "campaign": "C1_arch_and_optim",
      "date": "2026-08-23",
      "axis": "scaling",
      "title": "ViT-XL (4x Width, 8 Heads, 388M) + Champion Recipe",
      "change_summary": "Scale E028 width 384->768 (388.3M params, 4x) keeping depth 32 and 8 heads.",
      "parent_id": "E028",
      "model": {
        "backbone": "vit_xl_ls_sink_swiglu_r168",
        "scale": "xl",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 388.28,
        "flops_g": 69.96,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": null,
          "tar_1e5": 99.1852,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": 93.26,
          "tar_1e4": 95.61,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": 3047.0,
          "wall_hours": 11.7,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "promoted",
        "is_frontier_step": true,
        "rationale": "+0.173pp INS2@1e-5 and +1.09pp IJBB@1e-5 (93.26%); confirmed INS2 ceiling compression vs IJBB discrimination."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L267",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E029b",
      "legacy_id": "E029b",
      "campaign": "C1_arch_and_optim",
      "date": "2026-08-23",
      "axis": "scaling",
      "title": "ViT-XL Head-Count Control (16 Heads vs 8 Heads)",
      "change_summary": "Same 388.3M XL recipe as E029a with 16 attention heads (head_dim=48).",
      "parent_id": "E029a",
      "model": {
        "backbone": "vit_xl_ls_sink_swiglu_r168_h16",
        "scale": "xl",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 388.28,
        "flops_g": 69.96,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": null,
          "tar_1e5": 99.1687,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "neutral",
        "is_frontier_step": false,
        "rationale": "Virtual tie (-0.017pp vs E029a); head count closed as non-lever."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L266",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "XL_BASE",
      "legacy_id": "vit_xl_baseline",
      "campaign": "C1_arch_and_optim",
      "date": "2026-08-24",
      "axis": "scaling",
      "title": "Plain ViT-XL Baseline (454M, E000 Recipe — Recipe > Capacity)",
      "change_summary": "4x scale-up (454M params) using plain E000 recipe (108px, AdamW lr=1e-3, no LS/SwiGLU/Muon).",
      "parent_id": "E000",
      "model": {
        "backbone": "vit_xl",
        "scale": "xl",
        "image_size": 108,
        "patch_size": 9,
        "tokens": 144,
        "params_m": 454.03,
        "flops_g": 87.44,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "AdamW",
        "peak_lr": 0.001,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": null,
          "tar_1e5": 88.3972,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "negative",
        "is_frontier_step": false,
        "rationale": "-2.55pp WORSE than 114M ViT-B E000 (90.94%) and -10.62pp below 97M E028 (99.01%). Definitive proof that Recipe >> Capacity."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L265",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E030",
      "legacy_id": "E030",
      "campaign": "C1_arch_and_optim",
      "date": "2026-08-25",
      "axis": "normalization",
      "title": "NormMatch Dynamic Residual Magnitude Alignment",
      "change_summary": "Per-token branch-output rescaling h <- h * clamp(||x||/||h||) before LayerScale (0 extra params/FLOPs).",
      "parent_id": "E028",
      "model": {
        "backbone": "vit_b_ls_sink_swiglu_d32w384_r168_nm",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 97.41,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": null,
          "tar_1e5": 99.1021,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": 92.5511,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "promoted",
        "is_frontier_step": false,
        "rationale": "Won both benchmarks (+0.09pp INS2, +0.38pp IJBB@1e-5, +0.99pp IJBB@1e-6) at zero extra params."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L263",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E030_GeGLU",
      "legacy_id": "GeGLU_solo",
      "campaign": "C1_arch_and_optim",
      "date": "2026-08-25",
      "axis": "ffn_gating",
      "title": "GeGLU Gate Activation Control (Base + Muon)",
      "change_summary": "Swap SwiGLU SiLU gate -> GELU gate on E028 (exact param/FLOPs parity).",
      "parent_id": "E028",
      "model": {
        "backbone": "vit_b_ls_sink_geglu_d32w384_r168",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 97.41,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": null,
          "tar_1e5": 98.9649,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": 92.444,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "neutral",
        "is_frontier_step": false,
        "rationale": "+0.27pp IJBB@1e-5 with -0.05pp INS2; queued for orthogonal compose with NormMatch (E031a)."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L263",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E030_ReGLU",
      "legacy_id": "ReGLU_solo",
      "campaign": "C1_arch_and_optim",
      "date": "2026-08-25",
      "axis": "ffn_gating",
      "title": "ReGLU Gate Activation Control (Base + Muon)",
      "change_summary": "Swap SwiGLU SiLU gate -> ReLU gate on E028 (exact param/FLOPs parity).",
      "parent_id": "E028",
      "model": {
        "backbone": "vit_b_ls_sink_reglu_d32w384_r168",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 97.41,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": null,
          "tar_1e5": 98.9499,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": 35.43,
          "tar_1e5": 92.6388,
          "tar_1e4": 95.45,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "neutral",
        "is_frontier_step": false,
        "rationale": "+0.47pp IJBB@1e-5 (+1.87pp @1e-6) solo; queued for NM compose (E031b)."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L262",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E031a",
      "legacy_id": "E031a",
      "campaign": "C1_arch_and_optim",
      "date": "2026-08-25",
      "axis": "ffn_gating",
      "title": "Base Champion (10% PFC): NormMatch x GeGLU x Muon",
      "change_summary": "Compose NormMatch residual alignment + GeGLU gating on 97M Base + Muon.",
      "parent_id": "E028",
      "model": {
        "backbone": "vit_b_ls_sink_geglu_d32w384_r168_nm",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 97.41,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": null,
          "tar_1e5": 99.0661,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": 35.93,
          "tar_1e5": 93.1061,
          "tar_1e4": 95.61,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "promoted",
        "is_frontier_step": true,
        "rationale": "Super-additive IJBB compose (+0.93pp vs E028); 97M Base within 0.15pp of 388M XL E029a (93.26%)."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L261",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E031b",
      "legacy_id": "E031b",
      "campaign": "C1_arch_and_optim",
      "date": "2026-08-25",
      "axis": "ffn_gating",
      "title": "NormMatch x ReGLU Compose Control",
      "change_summary": "Compose NormMatch + ReGLU on 97M Base + Muon.",
      "parent_id": "E028",
      "model": {
        "backbone": "vit_b_ls_sink_reglu_d32w384_r168_nm",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 97.41,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": null,
          "tar_1e5": 99.019,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": 37.0,
          "tar_1e5": 92.2785,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "negative",
        "is_frontier_step": false,
        "rationale": "Did not stack at IJBB@1e-5 (-0.36pp vs ReGLU solo), though IJBB@1e-6 hit 37.00%."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L244",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "O1",
      "legacy_id": "O1_NorMuon",
      "campaign": "C1_arch_and_optim",
      "date": "2026-08-26",
      "axis": "optimizer",
      "title": "NorMuon (Neuron-Wise Second-Moment Calibration)",
      "change_summary": "Single-variable swap Muon -> NorMuon (beta2=0.95, RMS=0.2) on E028.",
      "parent_id": "E028",
      "model": {
        "backbone": "vit_b_ls_sink_swiglu_d32w384_r168",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 97.41,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "NorMuonHybrid",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": null,
          "tar_1e5": 99.0058,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": 35.11,
          "tar_1e5": 92.8919,
          "tar_1e4": 95.37,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": 6702.0,
          "wall_hours": 5.3,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "promoted",
        "is_frontier_step": false,
        "rationale": "+0.72pp IJBB@1e-5 over Muon E028 with INS2 neutral and only -1.7% speed cost."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L259",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E032",
      "legacy_id": "E032",
      "campaign": "C1_arch_and_optim",
      "date": "2026-08-26",
      "axis": "optimizer",
      "title": "Triple Compose Test: NorMuon x NormMatch x GeGLU",
      "change_summary": "Combine NorMuon with E031a (NM x GeGLU).",
      "parent_id": "E031a",
      "model": {
        "backbone": "vit_b_ls_sink_geglu_d32w384_r168_nm",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 97.41,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "NorMuonHybrid",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": null,
          "tar_1e5": 99.0816,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": 33.84,
          "tar_1e5": 92.3564,
          "tar_1e4": 95.61,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "negative",
        "is_frontier_step": false,
        "rationale": "-0.75pp IJBB vs E031a: NorMuon and NormMatch both regulate magnitude axis and interfere."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L258",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E033",
      "legacy_id": "E033",
      "campaign": "C1_arch_and_optim",
      "date": "2026-08-27",
      "axis": "scaling",
      "title": "XL Campaign-1 Champion: 388M GeGLU x NormMatch x Muon",
      "change_summary": "Scale E031a (GeGLU x NM x Muon) to XL 768-d; head BN running stats rebuilt on 2k real faces after fp16 overflow.",
      "parent_id": "E029a",
      "model": {
        "backbone": "vit_xl_ls_sink_geglu_r168_nm",
        "scale": "xl",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 388.28,
        "flops_g": 69.96,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": 97.96,
          "tar_1e5": 99.2576,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": 39.38,
          "tar_1e5": 92.5316,
          "tar_1e4": 95.57,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "record",
        "is_frontier_step": true,
        "rationale": "Campaign 1 INS2@1e-5 record (99.26%) and XL IJBB@1e-6 best (39.38%); uncovered fp32 BN protection rule at d=768."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L256",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E034",
      "legacy_id": "E034",
      "campaign": "C1_arch_and_optim",
      "date": "2026-08-27",
      "axis": "stem",
      "title": "Two-Layer Expanding Stem (588->576->GELU->384)",
      "change_summary": "Test whether linear patchify compression (588->384) is an information bottleneck.",
      "parent_id": "E031a",
      "model": {
        "backbone": "vit_b_ls_sink_geglu_d32w384_r168_nm_wstem",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 97.9,
        "flops_g": 17.65,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": null,
          "tar_1e5": 99.0224,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": 35.28,
          "tar_1e5": 92.6193,
          "tar_1e4": 95.37,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "negative",
        "is_frontier_step": false,
        "rationale": "-0.49pp IJBB vs E031a; definitively closed stem axis — linear patchify is optimal."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L255",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E035",
      "legacy_id": "E035",
      "campaign": "C1_arch_and_optim",
      "date": "2026-08-28",
      "axis": "attention",
      "title": "4 Register Tokens Replacing Attention-Sink (Campaign 2 Base)",
      "change_summary": "Replace eager-only attention-sink with 4 learnable FlashAttention-compatible register tokens.",
      "parent_id": "E031a",
      "model": {
        "backbone": "vit_b_ls_reg4_geglu_d32w384_r168_nm",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 97.41,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 89.02,
          "tar_1e7": 94.38,
          "tar_1e6": 97.512,
          "tar_1e5": 99.0842,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": 36.03,
          "tar_1e5": 92.8043,
          "tar_1e4": 95.41,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "baseline",
        "is_frontier_step": true,
        "rationale": "Equivalent to sink at 10% PFC with FlashAttention compatibility; frozen base for Campaign 2 (and later beat sink by +2.54pp at 100% PFC!)."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L254",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E036a",
      "legacy_id": "E036a",
      "campaign": "C1_arch_and_optim",
      "date": "2026-08-28",
      "axis": "resolution",
      "title": "2D RoPE + AttnPool Dynamic-Res ViT (Trained @168px)",
      "change_summary": "Replace absolute pos_embed + flatten head with 2D RoPE + K=8 AttnPool for dynamic resolution.",
      "parent_id": "E031a",
      "model": {
        "backbone": "vit_b_rope_geglu_nm",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 71.0,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": null,
          "tar_1e5": 97.07,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": 35.12,
          "tar_1e5": 90.02,
          "tar_1e4": 94.93,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "negative",
        "is_frontier_step": false,
        "rationale": "-2.0pp INS2 / -3.1pp IJBB native, and catastrophic cross-grid collapse (0.84% @112px, 21.06% @224px)."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L252-L253",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E036b",
      "legacy_id": "E036b",
      "campaign": "C1_arch_and_optim",
      "date": "2026-08-29",
      "axis": "resolution",
      "title": "2D RoPE + AttnPool (Trained @224px Cross-Grid Verification)",
      "change_summary": "Train RoPE + AttnPool at 224px (16x16) and evaluate at 224px vs 168px.",
      "parent_id": "E036a",
      "model": {
        "backbone": "vit_b_rope_geglu_nm",
        "scale": "base",
        "image_size": 224,
        "patch_size": 14,
        "tokens": 256,
        "params_m": 71.0,
        "flops_g": null,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": null,
          "tar_1e5": 97.55,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": 89.58,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "negative",
        "is_frontier_step": false,
        "rationale": "Scored 3.31% IJBB when evaluated at 168px; conclusively refuted single-resolution RoPE cross-grid transfer."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L245-L251",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "GOAL_A",
      "legacy_id": "GOAL-A",
      "campaign": "C2_tight_far_and_speedrun",
      "date": "2026-08-29",
      "axis": "loss_margin",
      "title": "ArcFace (m=0.5) + EMA on E035",
      "change_summary": "Swap CosFace m=0.4 -> ArcFace m=0.5 with rank-0 EMA (0.999).",
      "parent_id": "E035",
      "model": {
        "backbone": "vit_b_ls_reg4_geglu_d32w384_r168_nm",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 97.41,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "ArcFace(m=0.5,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": 97.2057,
          "tar_1e5": 98.9247,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": 34.05,
          "tar_1e5": 91.4216,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "negative",
        "is_frontier_step": false,
        "rationale": "Lost on both benchmarks (-0.31pp INS2@1e-6, -1.38pp IJBB@1e-5); measured EMA free gain ~+0.06-0.10pp."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L223",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "GOAL_B",
      "legacy_id": "GOAL-B",
      "campaign": "C2_tight_far_and_speedrun",
      "date": "2026-08-29",
      "axis": "loss_margin",
      "title": "AdaFace (m=0.4, h=0.333) + EMA on E035",
      "change_summary": "Swap CosFace -> official AdaFace norm-adaptive margin on E035.",
      "parent_id": "E035",
      "model": {
        "backbone": "vit_b_ls_reg4_geglu_d32w384_r168_nm",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 97.41,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "AdaFace(m=0.4,h=0.333)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": 97.3577,
          "tar_1e5": 98.9821,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": 34.99,
          "tar_1e5": 92.298,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "negative",
        "is_frontier_step": false,
        "rationale": "Negative on both benchmarks (-0.15pp INS2@1e-6, -0.51pp IJBB@1e-5)."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L224",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E045",
      "legacy_id": "E045",
      "campaign": "C2_tight_far_and_speedrun",
      "date": "2026-08-30",
      "axis": "geometry",
      "title": "Width-for-Depth Swap (d24 x w448)",
      "change_summary": "Swap d32xw384 -> d24xw448 (+2.1% FLOPs) to test whether Muon prefers wider matrices.",
      "parent_id": "E035",
      "model": {
        "backbone": "vit_b_ls_reg4_geglu_d24w448_r168_nm",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": null,
        "flops_g": 17.86,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": 97.4873,
          "tar_1e5": 99.0728,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": 36.88,
          "tar_1e5": 92.7459,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": 6970.0,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "neutral",
        "is_frontier_step": false,
        "rationale": "Tie on both primary axes; geometry axis closed."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L221",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E046",
      "legacy_id": "E046",
      "campaign": "C2_tight_far_and_speedrun",
      "date": "2026-08-30",
      "axis": "geometry",
      "title": "Aggressive Width-for-Depth Swap (d18 x w512)",
      "change_summary": "Exact 0%-FLOPs swap d32xw384 -> d18xw512.",
      "parent_id": "E035",
      "model": {
        "backbone": "vit_b_ls_reg4_geglu_d18w512_r168_nm",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": null,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": 97.2598,
          "tar_1e5": 98.9778,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": 33.61,
          "tar_1e5": 92.5414,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": 8258.0,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "negative",
        "is_frontier_step": false,
        "rationale": "Lost -0.25pp INS2@1e-6 and -2.41pp IJBB@1e-6; confirmed depth=32 is needed for hard pairs."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L222",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E048",
      "legacy_id": "E048",
      "campaign": "C2_tight_far_and_speedrun",
      "date": "2026-08-30",
      "axis": "loss_margin",
      "title": "CosFace Margin Ladder: m=0.5",
      "change_summary": "Raise CosFace margin 0.4 -> 0.5 on E035.",
      "parent_id": "E035",
      "model": {
        "backbone": "vit_b_ls_reg4_geglu_d32w384_r168_nm",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 97.41,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.5,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": 97.5969,
          "tar_1e5": 99.148,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": 35.62,
          "tar_1e5": 91.2561,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "negative",
        "is_frontier_step": false,
        "rationale": "Severe IJBB@1e-5 regression (-1.55pp) for minor +0.085pp INS2."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L229",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E049",
      "legacy_id": "E049",
      "campaign": "C2_tight_far_and_speedrun",
      "date": "2026-08-30",
      "axis": "loss_margin",
      "title": "CosFace Margin Ladder: m=0.6",
      "change_summary": "Raise CosFace margin 0.4 -> 0.6 on E035.",
      "parent_id": "E035",
      "model": {
        "backbone": "vit_b_ls_reg4_geglu_d32w384_r168_nm",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 97.41,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.6,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": 97.3441,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": 37.7,
          "tar_1e5": 92.27,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "negative",
        "is_frontier_step": false,
        "rationale": "Confirmed CosFace m=0.4 is the joint optimum; margin escalation trades away IJBB@1e-5."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L229",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E050",
      "legacy_id": "E050",
      "campaign": "C2_tight_far_and_speedrun",
      "date": "2026-08-30",
      "axis": "augmentation",
      "title": "Horizontal Flip Prob 0.1 -> 0.5",
      "change_summary": "Increase DALI prob_flip from 0.1 to 0.5.",
      "parent_id": "E035",
      "model": {
        "backbone": "vit_b_ls_reg4_geglu_d32w384_r168_nm",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 97.41,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [
          "prob_flip=0.5"
        ],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": 97.5112,
          "tar_1e5": 99.08,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": 37.83,
          "tar_1e5": 91.12,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "negative",
        "is_frontier_step": false,
        "rationale": "INS2 tie, IJBB@1e-5 crashed -1.68pp (recurring hardening seesaw: +1.80pp @1e-6 vs -1.68pp @1e-5)."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L217",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E051",
      "legacy_id": "E051",
      "campaign": "C2_tight_far_and_speedrun",
      "date": "2026-08-30",
      "axis": "augmentation",
      "title": "Photometric/Blur Aug Prob x2 (0.05 -> 0.10)",
      "change_summary": "Double blur/resize/gray/hsv/jpeg/noise probabilities from 0.05 to 0.10.",
      "parent_id": "E035",
      "model": {
        "backbone": "vit_b_ls_reg4_geglu_d32w384_r168_nm",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 97.41,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [
          "aug_prob=0.10"
        ],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": 97.58,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": 92.4927,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "negative",
        "is_frontier_step": false,
        "rationale": "Below gate on INS2 (+0.068pp) and -0.31pp on IJBB@1e-5; photometric augmentation axis closed."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L217",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E052",
      "legacy_id": "E052",
      "campaign": "C2_tight_far_and_speedrun",
      "date": "2026-08-31",
      "axis": "loss_margin",
      "title": "Interclass Duplicate Negative Filter (thresh=0.8)",
      "change_summary": "Zero logits/gradients for sampled negatives with raw cosine > 0.8.",
      "parent_id": "E035",
      "model": {
        "backbone": "vit_b_ls_reg4_geglu_d32w384_r168_nm",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 97.41,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [
          "filter_thresh=0.8"
        ],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": 97.5283,
          "tar_1e5": 99.0795,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": 36.02,
          "tar_1e5": 92.8432,
          "tar_1e4": 95.43,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "neutral",
        "is_frontier_step": false,
        "rationale": "Dead tie across all FARs (E053 at 0.9 also ±0.03); refuted >0.8 duplicate-class noise hypothesis on WF12M."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L214",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E054",
      "legacy_id": "E054",
      "campaign": "C2_tight_far_and_speedrun",
      "date": "2026-08-31",
      "axis": "loss_margin",
      "title": "Distributed ε-Softmax Label Smoothing (ε=0.05)",
      "change_summary": "Exact distributed label smoothing ε=0.05 over activated 10%-PFC negative columns.",
      "parent_id": "E035",
      "model": {
        "backbone": "vit_b_ls_reg4_geglu_d32w384_r168_nm",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 97.41,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4)+SmoothCE(eps=0.05)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 89.4142,
          "tar_1e7": 94.8574,
          "tar_1e6": 97.803,
          "tar_1e5": 99.2178,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": 37.81,
          "tar_1e5": 92.3373,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "neutral",
        "is_frontier_step": false,
        "rationale": "Strong +0.291pp INS2@1e-6 breakthrough, but IJBB@1e-5 -0.467pp broke guard; triggered dose-response sweep E056/E057."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L213",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E056",
      "legacy_id": "E056",
      "campaign": "C2_tight_far_and_speedrun",
      "date": "2026-09-01",
      "axis": "loss_margin",
      "title": "ε-Softmax Sweet Spot (ε=0.025, First Campaign-2 Promotion)",
      "change_summary": "Reduce label smoothing ε to 0.025 over sampled PFC negatives.",
      "parent_id": "E035",
      "model": {
        "backbone": "vit_b_ls_reg4_geglu_d32w384_r168_nm",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 97.41,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4)+SmoothCE(eps=0.025)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 89.351,
          "tar_1e7": 94.8377,
          "tar_1e6": 97.7506,
          "tar_1e5": 99.1927,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": 92.7556,
          "tar_1e4": 95.5501,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "promoted",
        "is_frontier_step": true,
        "rationale": "Passed both promotion gates (+0.239pp INS2@1e-6, IJBB -0.049pp inside 0.10pp guard); E055(0.10) over-dosed, E057(0.035) tied."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L212",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E058",
      "legacy_id": "E058",
      "campaign": "C2_tight_far_and_speedrun",
      "date": "2026-09-01",
      "axis": "loss_margin",
      "title": "FunFace Utility-Adaptive Margin (λ=0.3)",
      "change_summary": "Replace static CosFace with FunFace utility-adaptive margin (FG 2026, λ=0.3; E059 tested λ=0.1).",
      "parent_id": "E035",
      "model": {
        "backbone": "vit_b_ls_reg4_geglu_d32w384_r168_nm",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 97.41,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "FunFace(m=0.4,lam=0.3)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": 97.4394,
          "tar_1e5": 99.0686,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": 92.5511,
          "tar_1e4": 95.5599,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "negative",
        "is_frontier_step": false,
        "rationale": "Negative on both axes (E059 λ=0.1 crashed -2.01pp @1e-8 and -0.43pp IJBB); closed adaptive-margin axis."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L210",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E060",
      "legacy_id": "E060",
      "campaign": "C2_tight_far_and_speedrun",
      "date": "2026-09-02",
      "axis": "sampling",
      "title": "Unfreeze PartialFC Sampling: 10% -> 100% Full-Class Softmax",
      "change_summary": "Lift the 10% PFC sampling freeze to full 618k-class softmax (srate=1.0) on E035.",
      "parent_id": "E035",
      "model": {
        "backbone": "vit_b_ls_reg4_geglu_d32w384_r168_nm",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 97.41,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 90.9548,
          "tar_1e7": 95.374,
          "tar_1e6": 97.9672,
          "tar_1e5": 99.2441,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": 36.9912,
          "tar_1e5": 93.0282,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": 6022.0,
          "wall_hours": 7.0,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "promoted",
        "is_frontier_step": true,
        "rationale": "Huge dual-axis win (+0.455pp INS2@1e-6, +1.93pp @1e-8, +0.224pp IJBB@1e-5); 97M Base matched 388M XL E033 (97.96%)."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L208",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E061",
      "legacy_id": "E061",
      "campaign": "C2_tight_far_and_speedrun",
      "date": "2026-09-02",
      "axis": "sampling",
      "title": "2x2 Factorial: ε-Softmax (0.025) x Full Sampling (1.0)",
      "change_summary": "Stack E056 ε=0.025 onto E060 full-class PFC.",
      "parent_id": "E060",
      "model": {
        "backbone": "vit_b_ls_reg4_geglu_d32w384_r168_nm",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 97.41,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4)+SmoothCE(eps=0.025)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 91.5968,
          "tar_1e7": null,
          "tar_1e6": 98.0741,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": 92.5998,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "neutral",
        "is_frontier_step": false,
        "rationale": "+0.107pp INS2@1e-6 (first Base >98%) but -0.428pp IJBB@1e-5; confirmed ε primarily compensates 10%-sampling over-commitment."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L208",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E062",
      "legacy_id": "E062",
      "campaign": "C2_tight_far_and_speedrun",
      "date": "2026-09-02",
      "axis": "attention",
      "title": "Sink vs Registers Interaction at Full Sampling (1.0)",
      "change_summary": "Run E031a attention-sink at srate=1.0 to test equivalence with E060 registers.",
      "parent_id": "E060",
      "model": {
        "backbone": "vit_b_ls_sink_geglu_d32w384_r168_nm",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 97.41,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 91.7511,
          "tar_1e7": null,
          "tar_1e6": 98.0173,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": 90.4869,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "negative",
        "is_frontier_step": false,
        "rationale": "Equivalence broke under full sampling: registers beat sink by +2.54pp IJBB@1e-5!"
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L206",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E063",
      "legacy_id": "E063",
      "campaign": "C2_tight_far_and_speedrun",
      "date": "2026-09-02",
      "axis": "loss_margin",
      "title": "Margin Interaction at Full Sampling (m=0.5 @ 1.0)",
      "change_summary": "Re-check CosFace m=0.5 under full 618k-class sampling.",
      "parent_id": "E060",
      "model": {
        "backbone": "vit_b_ls_reg4_geglu_d32w384_r168_nm",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 97.41,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.5,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": 98.023,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": 86.3973,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "negative",
        "is_frontier_step": false,
        "rationale": "Catastrophic -6.63pp IJBB@1e-5 collapse (4x worse than at 10% PFC); margin axis definitively closed."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L206",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E066",
      "legacy_id": "E066",
      "campaign": "C2_tight_far_and_speedrun",
      "date": "2026-09-03",
      "axis": "moe",
      "title": "FaceMoE-Style Tiny-N MoE (N=3, k=2, z+balance aux) @1.0",
      "change_summary": "Literature-faithful N=3 GeGLU experts x h768 top-2 (exact active FLOPs parity, 125.8M params) + aux losses.",
      "parent_id": "E060",
      "model": {
        "backbone": "vit_b_ls_reg4_geglu_moe3_d32w384_r168_nm",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 125.8,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": 97.2056,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": 88.5686,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": 2200.0,
          "wall_hours": 16.4,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "negative",
        "is_frontier_step": false,
        "rationale": "-0.76pp INS2@1e-6 and -4.46pp IJBB@1e-5 vs dense twin E060; closed MoE for the 3rd time."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L204",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E067",
      "legacy_id": "E067",
      "campaign": "C2_tight_far_and_speedrun",
      "date": "2026-09-03",
      "axis": "moe",
      "title": "Tiny-N MoE + Degradation Diversity (Expert Autopsy)",
      "change_summary": "Add 3x blur/jpeg/noise degradation heterogeneity (0.15) to feed E066 MoE experts.",
      "parent_id": "E066",
      "model": {
        "backbone": "vit_b_ls_reg4_geglu_moe3_d32w384_r168_nm",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 125.8,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [
          "degr_prob=0.15"
        ],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": 97.1548,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": 35.08,
          "tar_1e5": 90.2726,
          "tar_1e4": 95.41,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "negative",
        "is_frontier_step": false,
        "rationale": "Still -2.76pp IJBB below dense E060. Router autopsy on 11.4k IJBB faces showed uniform routing (entropy 1.0980 vs ln3=1.0986) and near-zero degradation shift (L1 0.011-0.022): zero specialization."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L203-L204",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E070",
      "legacy_id": "E070",
      "campaign": "C2_tight_far_and_speedrun",
      "date": "2026-09-04",
      "axis": "geometry",
      "title": "Looped Weight-Tied ViT (16 Blocks x 2 Reps, -39% Params)",
      "change_summary": "Tie 32 block applications into 16 distinct blocks repeated x2 at exact FLOPs parity (59.6M params).",
      "parent_id": "E060",
      "model": {
        "backbone": "vit_b_ls_reg4_geglu_loop2_d32w384_r168_nm",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 59.6,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": 97.5084,
          "tar_1e5": 99.0302,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": 33.71,
          "tar_1e5": 88.4323,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "negative",
        "is_frontier_step": false,
        "rationale": "-0.46pp INS2@1e-6 and -4.60pp IJBB@1e-5; refuted vertical redundancy — 32 layers need distinct weights (E071 stopped early)."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L201",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E072",
      "legacy_id": "E072",
      "campaign": "C2_tight_far_and_speedrun",
      "date": "2026-09-04",
      "axis": "speedrun",
      "title": "Speedrun #1a: PFC Head-LR Multiplier x2",
      "change_summary": "Set discriminative 316M-param PFC head LR = 2x backbone LR on E060.",
      "parent_id": "E060",
      "model": {
        "backbone": "vit_b_ls_reg4_geglu_d32w384_r168_nm",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 97.41,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.005,
        "pfc_lr_mult": 2.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 91.4007,
          "tar_1e7": null,
          "tar_1e6": 98.0235,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": 38.9192,
          "tar_1e5": 92.9406,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "neutral",
        "is_frontier_step": false,
        "rationale": "Positive-and-guard-safe (+0.056pp INS2@1e-6, +0.45pp @1e-8); motivated x4/x6/x8 dose curve."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L198",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E073",
      "legacy_id": "E073",
      "campaign": "C2_tight_far_and_speedrun",
      "date": "2026-09-04",
      "axis": "speedrun",
      "title": "Speedrun #1b: PFC Head-LR Multiplier x4",
      "change_summary": "Set PFC head LR = 4x backbone LR on E060.",
      "parent_id": "E060",
      "model": {
        "backbone": "vit_b_ls_reg4_geglu_d32w384_r168_nm",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 97.41,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.005,
        "pfc_lr_mult": 4.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 91.8651,
          "tar_1e7": null,
          "tar_1e6": 98.0384,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": 37.371,
          "tar_1e5": 92.9893,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "neutral",
        "is_frontier_step": false,
        "rationale": "Best joint head-LR dose (+0.91pp @1e-8, +0.071pp @1e-6, IJBB tie)."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L198",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E074",
      "legacy_id": "E074",
      "campaign": "C2_tight_far_and_speedrun",
      "date": "2026-09-05",
      "axis": "speedrun",
      "title": "Speedrun #1c: PFC Head-LR Multiplier x8 (Base Ties XL IJBB)",
      "change_summary": "Set PFC head LR = 8x backbone LR on E060 (E075 tested x6: 97.97/92.81).",
      "parent_id": "E060",
      "model": {
        "backbone": "vit_b_ls_reg4_geglu_d32w384_r168_nm",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 97.41,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.005,
        "pfc_lr_mult": 8.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": 97.8235,
          "tar_1e5": 99.1863,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": 34.72,
          "tar_1e5": 93.2619,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "record",
        "is_frontier_step": false,
        "rationale": "97M Base tied all-time 388M XL IJBB record (93.26%), though INS2@1e-6 dipped -0.14pp."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L197",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E076",
      "legacy_id": "E076",
      "campaign": "C2_tight_far_and_speedrun",
      "date": "2026-09-05",
      "axis": "speedrun",
      "title": "Speedrun #2a: QK-Norm Control @ lr=5e-3",
      "change_summary": "Add QK-Norm inside attention at unchanged lr=5e-3.",
      "parent_id": "E060",
      "model": {
        "backbone": "vit_b_ls_reg4_geglu_qkn_d32w384_r168_nm",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 97.42,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": 98.0223,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": 92.5803,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "neutral",
        "is_frontier_step": false,
        "rationale": "Control showing QK-Norm alone at 5e-3 is mild; its real value is unlocking higher backbone LR (E077)."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L196",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E077",
      "legacy_id": "E077",
      "campaign": "C2_tight_far_and_speedrun",
      "date": "2026-09-05",
      "axis": "speedrun",
      "title": "Speedrun #2b: QK-Norm Unlocks lr=8e-3 (Base INS2 Record)",
      "change_summary": "Raise backbone LR 5e-3 -> 8e-3 stabilized by QK-Norm (broke E013 7.5e-3 collapse ceiling).",
      "parent_id": "E076",
      "model": {
        "backbone": "vit_b_ls_reg4_geglu_qkn_d32w384_r168_nm",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 97.42,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.008,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 91.5445,
          "tar_1e7": 95.6494,
          "tar_1e6": 98.1185,
          "tar_1e5": 99.3039,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": 38.0526,
          "tar_1e5": 91.7527,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "record",
        "is_frontier_step": false,
        "rationale": "Zero divergence at 8e-3; set Base INS2@1e-6 record (98.12%) but cost -1.28pp IJBB@1e-5 — cured by E078."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L196",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E078",
      "legacy_id": "E078",
      "campaign": "C2_tight_far_and_speedrun",
      "date": "2026-09-06",
      "axis": "speedrun",
      "title": "Speedrun Compose Champion: QK-Norm@8e-3 + PFC-LR x4",
      "change_summary": "Compose QK-Norm@8e-3 (E077) with PFC Head-LR x4 (E073) so discriminative head keeps pace with high backbone LR.",
      "parent_id": "E060",
      "model": {
        "backbone": "vit_b_ls_reg4_geglu_qkn_d32w384_r168_nm",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 97.42,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.008,
        "pfc_lr_mult": 4.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 91.5017,
          "tar_1e7": 95.6952,
          "tar_1e6": 98.0698,
          "tar_1e5": 99.2714,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": 0.4792
        },
        "ijbb": {
          "tar_1e6": 37.3223,
          "tar_1e5": 93.2425,
          "tar_1e4": 95.5501,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "promoted",
        "is_frontier_step": true,
        "rationale": "Broke the INS2-vs-IJBB trade-off: first cell simultaneously positive on ALL target axes (+0.103pp INS2@1e-6, +0.214pp IJBB@1e-5). E080/E081 (1e-2/1.2e-2) confirmed LR peaks at 8e-3."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L194-L195",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E082",
      "legacy_id": "E082",
      "campaign": "C2_tight_far_and_speedrun",
      "date": "2026-09-07",
      "axis": "speedrun",
      "title": "Speedrun #3: +Value Residual Learning (All-Time IJBB Record)",
      "change_summary": "Inject detached block-0 V into every block's residual via 32 zero-init learnable scalars on E078.",
      "parent_id": "E078",
      "model": {
        "backbone": "vit_b_ls_reg4_geglu_qkn_vrl_d32w384_r168_nm",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 97.42,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.008,
        "pfc_lr_mult": 4.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 91.1366,
          "tar_1e7": null,
          "tar_1e6": 97.9685,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": 34.96,
          "tar_1e5": 93.5248,
          "tar_1e4": 95.5696,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "record",
        "is_frontier_step": true,
        "rationale": "First model to break 93.26% IJBB@1e-5 ceiling (93.5248%, +0.282pp vs E078) at Base compute; Campaign 2 joint-avg champion (95.747)."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L192",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E083",
      "legacy_id": "E083",
      "campaign": "C2_tight_far_and_speedrun",
      "date": "2026-09-07",
      "axis": "speedrun",
      "title": "Muon Momentum Warmup (0.85 -> 0.95)",
      "change_summary": "Ramp Muon momentum 0.85->0.95 over warmup window on E078.",
      "parent_id": "E078",
      "model": {
        "backbone": "vit_b_ls_reg4_geglu_qkn_d32w384_r168_nm",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 97.42,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.008,
        "pfc_lr_mult": 4.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [
          "momentum_warmup"
        ],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 91.9015,
          "tar_1e7": null,
          "tar_1e6": 98.0787,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": 93.0867,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "neutral",
        "is_frontier_step": false,
        "rationale": "Neutral overall (INS2 tie, IJBB -0.16pp; extreme-tail 1e-8 91.90%); axis closed."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L192",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E084",
      "legacy_id": "E084",
      "campaign": "C2_tight_far_and_speedrun",
      "date": "2026-09-07",
      "axis": "speedrun",
      "title": "ReLU-Squared Gate on E082 (fp16 AMP Overflow)",
      "change_summary": "Replace GeGLU gate with ReLU^2 on E082.",
      "parent_id": "E082",
      "model": {
        "backbone": "vit_b_ls_reg4_relu2_qkn_vrl_d32w384_r168_nm",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 97.42,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.008,
        "pfc_lr_mult": 4.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "diverged"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": null,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "rejected_invalid",
        "is_frontier_step": false,
        "rationale": "Diverged to NaN mid-warmup under fp16 AMP (relu^2 overflows fp16 vs bf16 in LLM speedruns)."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L191",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E085",
      "legacy_id": "E085",
      "campaign": "C2_tight_far_and_speedrun",
      "date": "2026-09-07",
      "axis": "speedrun",
      "title": "Batch-Size Ramp Schedule on E082",
      "change_summary": "Ramp effective batch size during early training on E082.",
      "parent_id": "E082",
      "model": {
        "backbone": "vit_b_ls_reg4_geglu_qkn_vrl_d32w384_r168_nm",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 97.42,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.008,
        "pfc_lr_mult": 4.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [
          "batch_ramp"
        ],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": 97.9744,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": 93.2132,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "negative",
        "is_frontier_step": false,
        "rationale": "INS2 tie, IJBB -0.31pp vs E082; closed speedrun small-items."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L191",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E086",
      "legacy_id": "E086",
      "campaign": "C2_tight_far_and_speedrun",
      "date": "2026-09-08",
      "axis": "frontier_aux",
      "title": "Frontier S1a: Batch Relation Auxiliary Loss (λ=0.05)",
      "change_summary": "Add pairwise cosine relation auxiliary loss (λ=0.05) on E082.",
      "parent_id": "E082",
      "model": {
        "backbone": "vit_b_ls_reg4_geglu_qkn_vrl_d32w384_r168_nm",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 97.42,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.008,
        "pfc_lr_mult": 4.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 90.906,
          "tar_1e7": 95.3903,
          "tar_1e6": 97.9308,
          "tar_1e5": 99.2176,
          "tar_1e4": 99.7669,
          "tar_1e3": 99.9479,
          "tar_1e2": 99.9937,
          "rank1": 99.9977,
          "rank5": 100.0,
          "thr_1e7": 0.4828
        },
        "ijbb": {
          "tar_1e6": 35.443,
          "tar_1e5": 93.2911,
          "tar_1e4": 95.5404,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": 6.45,
          "amp_skips": 54
        }
      },
      "verdict": {
        "status": "negative",
        "is_frontier_step": false,
        "rationale": "Did not clear promotion gate vs E082 (ΔINS2@1e-6=+0.000pp, ΔIJBB@1e-5=+0.000pp)."
      },
      "provenance": {
        "source_kind": "receipt_json",
        "source_ref": "artifacts/frontier_campaign/results/E086.json",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E087",
      "legacy_id": "E087",
      "campaign": "C2_tight_far_and_speedrun",
      "date": "2026-09-08",
      "axis": "frontier_aux",
      "title": "Frontier S1b: Batch Relation Auxiliary Loss (λ=0.15)",
      "change_summary": "Add pairwise cosine relation auxiliary loss (λ=0.15) on E082.",
      "parent_id": "E082",
      "model": {
        "backbone": "vit_b_ls_reg4_geglu_qkn_vrl_d32w384_r168_nm",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 97.42,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.008,
        "pfc_lr_mult": 4.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 90.4804,
          "tar_1e7": 95.0859,
          "tar_1e6": 97.9149,
          "tar_1e5": 99.2222,
          "tar_1e4": 99.7683,
          "tar_1e3": 99.9491,
          "tar_1e2": 99.9923,
          "rank1": 99.9988,
          "rank5": 100.0,
          "thr_1e7": 0.4874
        },
        "ijbb": {
          "tar_1e6": 35.9883,
          "tar_1e5": 93.3009,
          "tar_1e4": 95.5501,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": 6.45,
          "amp_skips": 59
        }
      },
      "verdict": {
        "status": "negative",
        "is_frontier_step": false,
        "rationale": "Did not clear promotion gate vs E082 (ΔINS2@1e-6=+0.000pp, ΔIJBB@1e-5=+0.000pp)."
      },
      "provenance": {
        "source_kind": "receipt_json",
        "source_ref": "artifacts/frontier_campaign/results/E087.json",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E088",
      "legacy_id": "E088",
      "campaign": "C2_tight_far_and_speedrun",
      "date": "2026-09-08",
      "axis": "augmentation",
      "title": "Frontier S2a: Mild Alignment Jitter on E082",
      "change_summary": "Add mild affine alignment jitter augmentation on E082.",
      "parent_id": "E082",
      "model": {
        "backbone": "vit_b_ls_reg4_geglu_qkn_vrl_d32w384_r168_nm",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 97.42,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.008,
        "pfc_lr_mult": 4.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 91.891,
          "tar_1e7": 95.6072,
          "tar_1e6": 98.0061,
          "tar_1e5": 99.2573,
          "tar_1e4": 99.7747,
          "tar_1e3": 99.9496,
          "tar_1e2": 99.9926,
          "rank1": 99.9977,
          "rank5": 100.0,
          "thr_1e7": 0.4814
        },
        "ijbb": {
          "tar_1e6": 37.1081,
          "tar_1e5": 93.0769,
          "tar_1e4": 95.3846,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": 6.45,
          "amp_skips": 58
        }
      },
      "verdict": {
        "status": "negative",
        "is_frontier_step": false,
        "rationale": "Did not clear promotion gate vs E082 (ΔINS2@1e-6=+0.000pp, ΔIJBB@1e-5=+0.000pp)."
      },
      "provenance": {
        "source_kind": "receipt_json",
        "source_ref": "artifacts/frontier_campaign/results/E088.json",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E089",
      "legacy_id": "E089",
      "campaign": "C2_tight_far_and_speedrun",
      "date": "2026-09-08",
      "axis": "distillation",
      "title": "Frontier S2b: Alignment Jitter + Frozen E082 Teacher Consistency",
      "change_summary": "Add clean-view frozen E082 teacher consistency on 25% of batch.",
      "parent_id": "E082",
      "model": {
        "backbone": "vit_b_ls_reg4_geglu_qkn_vrl_d32w384_r168_nm",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 97.42,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.008,
        "pfc_lr_mult": 4.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 91.7939,
          "tar_1e7": 95.6301,
          "tar_1e6": 98.0293,
          "tar_1e5": 99.2605,
          "tar_1e4": 99.7792,
          "tar_1e3": 99.9515,
          "tar_1e2": 99.993,
          "rank1": 99.9965,
          "rank5": 99.9988,
          "thr_1e7": 0.479
        },
        "ijbb": {
          "tar_1e6": 35.3067,
          "tar_1e5": 93.1159,
          "tar_1e4": 95.5209,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": 6.86,
          "amp_skips": 54
        }
      },
      "verdict": {
        "status": "negative",
        "is_frontier_step": false,
        "rationale": "Did not clear promotion gate vs E082 (ΔINS2@1e-6=+0.000pp, ΔIJBB@1e-5=+0.000pp)."
      },
      "provenance": {
        "source_kind": "receipt_json",
        "source_ref": "artifacts/frontier_campaign/results/E089.json",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E090",
      "legacy_id": "E090",
      "campaign": "C2_tight_far_and_speedrun",
      "date": "2026-09-09",
      "axis": "attention",
      "title": "Frontier S3a: Head-Wise SDPA Output Gate",
      "change_summary": "Add per-head sigmoid output gating on E082 attention.",
      "parent_id": "E082",
      "model": {
        "backbone": "vit_b_ls_reg4_geglu_qkn_vrl_d32w384_r168_nm_gate_head",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 97.51,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.008,
        "pfc_lr_mult": 4.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 91.2495,
          "tar_1e7": 95.3328,
          "tar_1e6": 97.9608,
          "tar_1e5": 99.2373,
          "tar_1e4": 99.7659,
          "tar_1e3": 99.9443,
          "tar_1e2": 99.9897,
          "rank1": 99.9965,
          "rank5": 99.9988,
          "thr_1e7": 0.4842
        },
        "ijbb": {
          "tar_1e6": 34.4985,
          "tar_1e5": 92.9893,
          "tar_1e4": 95.5794,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": 6.68,
          "amp_skips": 53
        }
      },
      "verdict": {
        "status": "negative",
        "is_frontier_step": false,
        "rationale": "Did not clear promotion gate vs E082 (ΔINS2@1e-6=+0.000pp, ΔIJBB@1e-5=+0.000pp)."
      },
      "provenance": {
        "source_kind": "receipt_json",
        "source_ref": "artifacts/frontier_campaign/results/E090.json",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E091",
      "legacy_id": "E091",
      "campaign": "C2_tight_far_and_speedrun",
      "date": "2026-09-09",
      "axis": "attention",
      "title": "Frontier S3b: Channel-Wise SDPA Output Gate",
      "change_summary": "Add per-channel sigmoid output gating on E082 attention (+6.1% FLOPs).",
      "parent_id": "E082",
      "model": {
        "backbone": "vit_b_ls_reg4_geglu_qkn_vrl_d32w384_r168_nm_gate_channel",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 102.15,
        "flops_g": 18.56,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.008,
        "pfc_lr_mult": 4.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 91.434,
          "tar_1e7": 95.5228,
          "tar_1e6": 98.0517,
          "tar_1e5": 99.2783,
          "tar_1e4": 99.7824,
          "tar_1e3": 99.951,
          "tar_1e2": 99.9943,
          "rank1": 99.9988,
          "rank5": 99.9988,
          "thr_1e7": 0.4833
        },
        "ijbb": {
          "tar_1e6": 37.7118,
          "tar_1e5": 93.5054,
          "tar_1e4": 95.628,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": 6.8,
          "amp_skips": 55
        }
      },
      "verdict": {
        "status": "neutral",
        "is_frontier_step": false,
        "rationale": "Guard-safe (+0.083pp INS2@1e-6, -0.019pp IJBB@1e-5) but below +0.15pp promotion gate; later revived with MLF+Head2048 in Stage 1 B3!"
      },
      "provenance": {
        "source_kind": "receipt_json",
        "source_ref": "artifacts/frontier_campaign/results/E091.json",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E092",
      "legacy_id": "E092",
      "campaign": "C2_tight_far_and_speedrun",
      "date": "2026-09-09",
      "axis": "loss_margin",
      "title": "Frontier S4a: QCFace Quality-Regularized CosFace",
      "change_summary": "Add QCFace quality regularizer inside CosFace PFC on E082.",
      "parent_id": "E082",
      "model": {
        "backbone": "vit_b_ls_reg4_geglu_qkn_vrl_d32w384_r168_nm",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 97.42,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.008,
        "pfc_lr_mult": 4.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 91.6412,
          "tar_1e7": 95.3807,
          "tar_1e6": 97.9256,
          "tar_1e5": 99.2178,
          "tar_1e4": 99.7635,
          "tar_1e3": 99.9448,
          "tar_1e2": 99.993,
          "rank1": 99.9988,
          "rank5": 100.0,
          "thr_1e7": 0.4825
        },
        "ijbb": {
          "tar_1e6": 36.0565,
          "tar_1e5": 92.9796,
          "tar_1e4": 95.6183,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": 6.46,
          "amp_skips": 53
        }
      },
      "verdict": {
        "status": "negative",
        "is_frontier_step": false,
        "rationale": "Did not clear promotion gate vs E082 (ΔINS2@1e-6=+0.000pp, ΔIJBB@1e-5=+0.000pp)."
      },
      "provenance": {
        "source_kind": "receipt_json",
        "source_ref": "artifacts/frontier_campaign/results/E092.json",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E093",
      "legacy_id": "E093",
      "campaign": "C2_tight_far_and_speedrun",
      "date": "2026-09-09",
      "axis": "loss_margin",
      "title": "Frontier S4b: QCFace Quality-Regularized Easy-Margin ArcFace",
      "change_summary": "Add QCFace quality regularizer with easy-margin ArcFace on E082.",
      "parent_id": "E082",
      "model": {
        "backbone": "vit_b_ls_reg4_geglu_qkn_vrl_d32w384_r168_nm",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 97.42,
        "flops_g": 17.49,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.008,
        "pfc_lr_mult": 4.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 89.7833,
          "tar_1e7": 94.6585,
          "tar_1e6": 97.6387,
          "tar_1e5": 99.1118,
          "tar_1e4": 99.734,
          "tar_1e3": 99.9419,
          "tar_1e2": 99.9922,
          "rank1": 99.9988,
          "rank5": 100.0,
          "thr_1e7": 0.5175
        },
        "ijbb": {
          "tar_1e6": 38.15,
          "tar_1e5": 93.1256,
          "tar_1e4": 95.3554,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": 6.47,
          "amp_skips": 57
        }
      },
      "verdict": {
        "status": "negative",
        "is_frontier_step": false,
        "rationale": "Did not clear promotion gate vs E082 (ΔINS2@1e-6=+0.000pp, ΔIJBB@1e-5=+0.000pp)."
      },
      "provenance": {
        "source_kind": "receipt_json",
        "source_ref": "artifacts/frontier_campaign/results/E093.json",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E094",
      "legacy_id": "E094",
      "campaign": "C2_tight_far_and_speedrun",
      "date": "2026-09-10",
      "axis": "scaling",
      "title": "XL x E078 Speedrun Recipe (Head-LR x4, 388M)",
      "change_summary": "Lift E078 (Reg4 + GeGLU + QK-Norm@8e-3 + PFC-LRx4 + srate1.0) to 388.3M XL scale.",
      "parent_id": "E078",
      "model": {
        "backbone": "vit_xl_reg4_geglu_qkn_r168_nm",
        "scale": "xl",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 388.29,
        "flops_g": 69.96,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.008,
        "pfc_lr_mult": 4.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 91.1,
          "tar_1e7": 95.81,
          "tar_1e6": 98.299,
          "tar_1e5": 99.374,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": 99.9988,
          "rank5": 99.9988,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": 37.43,
          "tar_1e5": 92.6972,
          "tar_1e4": 95.63,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": 10600.0,
          "wall_hours": 13.32,
          "amp_skips": 0
        }
      },
      "verdict": {
        "status": "record",
        "is_frontier_step": true,
        "rationale": "Campaign 2 INS2 record (+0.33pp @1e-6 vs E082, 99.37% @1e-5) with 0 AMP skips; later surpassed by Base-scale Stage 0-2 models!"
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L112",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E095",
      "legacy_id": "E095",
      "campaign": "C2_tight_far_and_speedrun",
      "date": "2026-09-10",
      "axis": "scaling",
      "title": "XL x IJBB-Dose Recipe (Head-LR x8, 388M)",
      "change_summary": "Same 388.3M XL net as E094 with PFC Head-LR x8 (testing steeper dose-response at XL).",
      "parent_id": "E094",
      "model": {
        "backbone": "vit_xl_reg4_geglu_qkn_r168_nm",
        "scale": "xl",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 388.29,
        "flops_g": 69.96,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.008,
        "pfc_lr_mult": 8.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 88.84,
          "tar_1e7": 95.21,
          "tar_1e6": 98.0466,
          "tar_1e5": 99.2829,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": 100.0,
          "rank5": 100.0,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": 39.03,
          "tar_1e5": 93.3593,
          "tar_1e4": 95.64,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": 10600.0,
          "wall_hours": 13.35,
          "amp_skips": 0
        }
      },
      "verdict": {
        "status": "record",
        "is_frontier_step": false,
        "rationale": "XL-family IJBB@1e-5 record (93.36%, +0.66pp over E094) and perfect 100/100 Rank-1/5; confirmed steeper head-LR dose response at XL."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L113",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E094_BNFIX_AUDIT",
      "legacy_id": "E094-bnfix",
      "campaign": "C2_tight_far_and_speedrun",
      "date": "2026-09-11",
      "axis": "bn_audit",
      "title": "BN-Rebuild Leakage Trap Audit (Test-Set Stats on E094)",
      "change_summary": "Rebuild head-BN running stats on 8,000 clean INS2 images (flagged immediately for test-distribution leakage).",
      "parent_id": "E094",
      "model": {
        "backbone": "vit_xl_reg4_geglu_qkn_r168_nm",
        "scale": "xl",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 388.29,
        "flops_g": 69.96,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.008,
        "pfc_lr_mult": 4.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [
          "bn_rebuild_on_ins2_provisional"
        ],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": 98.7394,
          "tar_1e5": 99.611,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": 36.51,
          "tar_1e5": 92.6972,
          "tar_1e4": 95.56,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "provisional_leakage",
        "is_frontier_step": false,
        "rationale": "Apparent +0.44pp INS2@1e-6 gain (-0.92pp IJBB@1e-6) was held provisional as leakage risk and later REFUTED by clean WF12M BN-rebuild (F03_BNFIX_WF12M_AUDIT: -0.01pp)."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L76-L86",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E096",
      "legacy_id": "E096",
      "campaign": "C2_tight_far_and_speedrun",
      "date": "2026-09-11",
      "axis": "augmentation",
      "title": "Simplified Random-Patch DPAP Mild (K=15, α=0.5, p=0.5)",
      "change_summary": "Frequency-domain FFT amplitude mixing on 15 random 14x14 patches (phase preserved) on E094 XL.",
      "parent_id": "E094",
      "model": {
        "backbone": "vit_xl_reg4_geglu_qkn_r168_nm",
        "scale": "xl",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 388.29,
        "flops_g": 69.96,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.008,
        "pfc_lr_mult": 4.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [
          "dpap_k=15",
          "dpap_alpha=0.5",
          "dpap_p=0.5",
          "bn_rebuild_required"
        ],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": 98.7404,
          "tar_1e5": 99.6249,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": 36.54,
          "tar_1e5": 92.9309,
          "tar_1e4": 95.64,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "neutral",
        "is_frontier_step": false,
        "rationale": "Dead tie vs matched E094-bnfix on INS2 (98.740 vs 98.739), +0.23pp IJBB; E097 strong dose (K=36, α=1.0) diverged to NaN in epoch 1. DPAP axis closed."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L78-L82",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "E098",
      "legacy_id": "E098/E098b",
      "campaign": "C2_tight_far_and_speedrun",
      "date": "2026-09-12",
      "axis": "scaling",
      "title": "2-Node 16-GPU Joint-Data XL Scaling Probe (75M Images / 2.36M IDs)",
      "change_summary": "Dual-head multi-dataset 16-GPU training on Private-75M-2.36M-IDs (6x WF12M); E098 lr=8e-3 stopped @40%, E098b lr=4e-3/wu10k stopped @11.3%.",
      "parent_id": "E094",
      "model": {
        "backbone": "vit_xl_reg4_geglu_qkn_r168_nm",
        "scale": "xl",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 388.29,
        "flops_g": 69.96,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "Private-75M-2.36M-IDs",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.004,
        "pfc_lr_mult": 4.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "stopped"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": null,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": null,
          "rank5": null,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": 5000.0,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "stopped_early",
        "is_frontier_step": false,
        "rationale": "Validated cross-node 16-GPU linear scaling (~6% comm overhead) and LR-vs-loss valley divergence at 2.36M classes before user-directed stop."
      },
      "provenance": {
        "source_kind": "curated_ledger",
        "source_ref": "AGENTS.md#L13-L68",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "W01_HEAD512",
      "legacy_id": "wide_head_512",
      "campaign": "C3_wide_head_and_fold_108",
      "date": "2026-11-26",
      "axis": "wide_head_svd",
      "title": "Paired Control: Plain ViT-B 512-d Head (108px, 10% PFC)",
      "change_summary": "Exact paired control (shared init, seed 3407) for wide-head A/B: 512->512 head, evaluated at BN2 512-d.",
      "parent_id": "E000",
      "model": {
        "backbone": "vit_b_head512",
        "scale": "base",
        "image_size": 108,
        "patch_size": 9,
        "tokens": 144,
        "params_m": null,
        "flops_g": null,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "AdamW",
        "peak_lr": 0.001,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 68.9242,
          "tar_1e7": 79.3946,
          "tar_1e6": 88.0445,
          "tar_1e5": 93.8808,
          "tar_1e4": 97.4602,
          "tar_1e3": 99.2226,
          "tar_1e2": 99.8482,
          "rank1": 99.949,
          "rank5": 99.9884,
          "thr_1e7": 0.5232
        },
        "ijbb": {
          "tar_1e6": 29.4645,
          "tar_1e5": 81.85,
          "tar_1e4": 93.5054,
          "tar_1e3": 95.9883,
          "tar_1e2": 97.6339
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "baseline",
        "is_frontier_step": false,
        "rationale": "Paired 512-head baseline for isolating training-head width effect."
      },
      "provenance": {
        "source_kind": "receipt_json",
        "source_ref": "artifacts/c3_wide_head/final_20261126/comparison.json",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "W02_HEAD1024_BN1",
      "legacy_id": "wide_head_1024_bn1",
      "campaign": "C3_wide_head_and_fold_108",
      "date": "2026-11-26",
      "axis": "wide_head_svd",
      "title": "Wide Training Head 1024 -> BN1 512-d Export",
      "change_summary": "Expand classification embedding 512->1024 during training; export intermediate BN1 512-d at zero inference cost.",
      "parent_id": "W01_HEAD512",
      "model": {
        "backbone": "vit_b_widehead_1024",
        "scale": "base",
        "image_size": 108,
        "patch_size": 9,
        "tokens": 144,
        "params_m": null,
        "flops_g": null,
        "train_embed_dim": 1024,
        "eval_embed_dim": 512,
        "eval_readout": "bn1_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "AdamW",
        "peak_lr": 0.001,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 74.7396,
          "tar_1e7": 84.2717,
          "tar_1e6": 91.3577,
          "tar_1e5": 95.8982,
          "tar_1e4": 98.4319,
          "tar_1e3": 99.562,
          "tar_1e2": 99.9156,
          "rank1": 99.978,
          "rank5": 99.9896,
          "thr_1e7": 0.5202
        },
        "ijbb": {
          "tar_1e6": 29.26,
          "tar_1e5": 88.5005,
          "tar_1e4": 94.3038,
          "tar_1e3": 96.3875,
          "tar_1e2": 97.5852
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "promoted",
        "is_frontier_step": true,
        "rationale": "Massive +3.31pp INS2@1e-6, +2.02pp INS2@1e-5, and +6.65pp IJBB@1e-5 purely from training in 1024-d classification space."
      },
      "provenance": {
        "source_kind": "receipt_json",
        "source_ref": "artifacts/c3_wide_head/final_20261126/comparison.json",
        "checkpoint_sha256": "86dc5abc37990da5074b565e9e1fb20537dd99ff7cdeb2a8f1432545b0272429"
      }
    },
    {
      "id": "W03_HEAD1024_SVD512",
      "legacy_id": "vitb_head1024_svd512_20261126",
      "campaign": "C3_wide_head_and_fold_108",
      "date": "2026-11-26",
      "axis": "wide_head_svd",
      "title": "Standard Baseline: Wide Head 1024 + Train-Fitted Uncentered SVD->512",
      "change_summary": "Project BN2 1024 -> L2 -> train-fitted uncentered SVD 512 -> L2 (fitted strictly on 261,632 WF12M train crops).",
      "parent_id": "W02_HEAD1024_BN1",
      "model": {
        "backbone": "vit_b_widehead_1024",
        "scale": "base",
        "image_size": 108,
        "patch_size": 9,
        "tokens": 144,
        "params_m": null,
        "flops_g": null,
        "train_embed_dim": 1024,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_l2_svd512_l2"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "AdamW",
        "peak_lr": 0.001,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 75.1638,
          "tar_1e7": 84.9391,
          "tar_1e6": 91.8399,
          "tar_1e5": 96.1774,
          "tar_1e4": 98.5508,
          "tar_1e3": 99.5967,
          "tar_1e2": 99.9206,
          "rank1": 99.9768,
          "rank5": 99.9907,
          "thr_1e7": 0.5083
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "promoted",
        "is_frontier_step": true,
        "rationale": "+0.28pp @1e-5 / +0.48pp @1e-6 over BN1 512, virtually 0.0000pp lossless vs raw 1024-d (96.1774% vs 96.1774%). Adopted as formal standard baseline."
      },
      "provenance": {
        "source_kind": "receipt_json",
        "source_ref": "baselines/c3_vitb_head1024_svd512_20261126/manifest.json",
        "checkpoint_sha256": "86dc5abc37990da5074b565e9e1fb20537dd99ff7cdeb2a8f1432545b0272429"
      }
    },
    {
      "id": "W04_HEAD1024_PCA_WHITEN",
      "legacy_id": "trainfit_pca_whiten_l2",
      "campaign": "C3_wide_head_and_fold_108",
      "date": "2026-11-26",
      "axis": "wide_head_svd",
      "title": "Projection Ablation: Whitened PCA->512 (Catastrophic Collapse)",
      "change_summary": "Compare full whitening PCA vs uncentered SVD on identical 1024-d checkpoint & WF12M fit pool.",
      "parent_id": "W03_HEAD1024_SVD512",
      "model": {
        "backbone": "vit_b_widehead_1024",
        "scale": "base",
        "image_size": 108,
        "patch_size": 9,
        "tokens": 144,
        "params_m": null,
        "flops_g": null,
        "train_embed_dim": 1024,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_l2_pca_whiten512_l2"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "AdamW",
        "peak_lr": 0.001,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 15.7409,
          "tar_1e7": 26.1944,
          "tar_1e6": 44.5841,
          "tar_1e5": 70.9035,
          "tar_1e4": 87.8187,
          "tar_1e3": 95.6695,
          "tar_1e2": 99.0202,
          "rank1": 99.7054,
          "rank5": 99.9304,
          "thr_1e7": 0.5214
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "negative",
        "is_frontier_step": false,
        "rationale": "Full whitening collapsed TAR@1e-5 to 70.90% (-25.27pp) by amplifying weak-direction noise and distorting cosine geometry."
      },
      "provenance": {
        "source_kind": "receipt_json",
        "source_ref": "artifacts/c3_trainfit_reduce512/comparison.json",
        "checkpoint_sha256": "86dc5abc37990da5074b565e9e1fb20537dd99ff7cdeb2a8f1432545b0272429"
      }
    },
    {
      "id": "W05_HEAD2048_SVD512",
      "legacy_id": "head2048_svd512",
      "campaign": "C3_wide_head_and_fold_108",
      "date": "2026-11-26",
      "axis": "wide_head_svd",
      "title": "Wide Training Head 2048 + Train-Fitted SVD->512 (108px)",
      "change_summary": "Expand classification embedding further to 2048-d on plain 108px ViT-B, projected via train-SVD->512.",
      "parent_id": "W03_HEAD1024_SVD512",
      "model": {
        "backbone": "vit_b_widehead_2048",
        "scale": "base",
        "image_size": 108,
        "patch_size": 9,
        "tokens": 144,
        "params_m": null,
        "flops_g": null,
        "train_embed_dim": 2048,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_l2_svd512_l2"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "AdamW",
        "peak_lr": 0.001,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 75.6219,
          "tar_1e7": 84.9898,
          "tar_1e6": 91.5995,
          "tar_1e5": 96.0224,
          "tar_1e4": 98.4549,
          "tar_1e3": 99.5602,
          "tar_1e2": 99.9167,
          "rank1": 99.9745,
          "rank5": 99.993,
          "thr_1e7": 0.4993
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": null,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "neutral",
        "is_frontier_step": false,
        "rationale": "Slightly below 1024 at 1e-6/1e-5 (96.02% vs 96.18%) on plain 108px, yet already hinted higher tight-FAR tail (75.62% @1e-8) — later huge win at 168px Stage 1 B3 & Stage 2 C4!"
      },
      "provenance": {
        "source_kind": "receipt_json",
        "source_ref": "artifacts/c3_trainfit_reduce512/comparison.json",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "F01_CTRL_108",
      "legacy_id": "fc2_fold_control",
      "campaign": "C3_wide_head_and_fold_108",
      "date": "2026-11-26",
      "axis": "fc2_fold",
      "title": "Strong 108px Recipe Control (Reg4+GeGLU+Muon+FullPFC)",
      "change_summary": "108px strong d32xw384 recipe control for FC2-fold / WSD / BN-rebuild series.",
      "parent_id": "E060",
      "model": {
        "backbone": "vit_b_ls_reg4_geglu_d32w384_h512",
        "scale": "base",
        "image_size": 108,
        "patch_size": 9,
        "tokens": 144,
        "params_m": null,
        "flops_g": null,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 86.9855,
          "tar_1e7": 93.5501,
          "tar_1e6": 97.2812,
          "tar_1e5": 99.0201,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": 99.9954,
          "rank5": 99.9977,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": 36.446,
          "tar_1e5": 91.5093,
          "tar_1e4": 95.2872,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "baseline",
        "is_frontier_step": false,
        "rationale": "Locked 108px strong-recipe baseline for cyclic FC2-fold and WSD ablations."
      },
      "provenance": {
        "source_kind": "receipt_json",
        "source_ref": "artifacts/c3_fc2_fold_b24_e8_lr2x_wf12m_20261130/receipts/comparison.json",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "F02_FC2FOLD_B24_SVD512",
      "legacy_id": "b24_e8_h512_svd512",
      "campaign": "C3_wide_head_and_fold_108",
      "date": "2026-12-01",
      "axis": "fc2_fold",
      "title": "Cyclic FC2-Fold (L00-23 Folded, L24-31 Native) + SVD512",
      "change_summary": "Train-time cyclic FC2 weight banks folded into single inference FFN (0% extra inference FLOPs) + SVD512.",
      "parent_id": "F01_CTRL_108",
      "model": {
        "backbone": "vit_b_ls_reg4_geglu_d32w384_h512",
        "scale": "base",
        "image_size": 108,
        "patch_size": 9,
        "tokens": 144,
        "params_m": null,
        "flops_g": null,
        "train_embed_dim": 1024,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_l2_svd512_l2"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 88.9148,
          "tar_1e7": 94.1822,
          "tar_1e6": 97.4881,
          "tar_1e5": 99.08,
          "tar_1e4": 99.7199,
          "tar_1e3": 99.9313,
          "tar_1e2": 99.9844,
          "rank1": 99.9977,
          "rank5": 99.9988,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": 36.777,
          "tar_1e5": 92.4051,
          "tar_1e4": 95.4236,
          "tar_1e3": 96.777,
          "tar_1e2": 97.6923
        },
        "diagnostics": {
          "svd_erank": 244.9216,
          "svd_retained_energy": 0.9999999558689383,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "neutral",
        "is_frontier_step": false,
        "rationale": "Boosted IJBB@1e-5 +0.66pp over control (91.74% -> 92.41%) at 0% inference overhead, with slight INS2@1e-6 trade (-0.09pp)."
      },
      "provenance": {
        "source_kind": "receipt_json",
        "source_ref": "artifacts/c3_h1024_b24_e8_wf12m_20261201/receipts/b24_e8_h512_svd512.json",
        "checkpoint_sha256": "a67f2596c0fa31b6bc034b6d40bcba12aa34100a59eb887ea8425d28f775fd04"
      }
    },
    {
      "id": "F03_BNFIX_WF12M_AUDIT",
      "legacy_id": "b24_e8_h512_bnfix_wf12m",
      "campaign": "C3_wide_head_and_fold_108",
      "date": "2026-12-02",
      "axis": "bn_audit",
      "title": "Clean WF12M-Only BN-Rebuild Verification (Refutes Leakage Gain)",
      "change_summary": "Rebuild head-BN running stats strictly on clean WF12M training crops (no test data touched).",
      "parent_id": "F02_FC2FOLD_B24_SVD512",
      "model": {
        "backbone": "vit_b_ls_reg4_geglu_d32w384_h512",
        "scale": "base",
        "image_size": 108,
        "patch_size": 9,
        "tokens": 144,
        "params_m": null,
        "flops_g": null,
        "train_embed_dim": 1024,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_l2_svd512_l2"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [
          "bn_rebuild_wf12m_clean"
        ],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 88.8337,
          "tar_1e7": 94.1346,
          "tar_1e6": 97.4781,
          "tar_1e5": 99.076,
          "tar_1e4": 99.7183,
          "tar_1e3": 99.9312,
          "tar_1e2": 99.9844,
          "rank1": 99.9977,
          "rank5": 99.9988,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": 36.8062,
          "tar_1e5": 92.3661,
          "tar_1e4": 95.4333,
          "tar_1e3": 96.7478,
          "tar_1e2": 97.6728
        },
        "diagnostics": {
          "svd_erank": 244.9679,
          "svd_retained_energy": 0.9999999557274488,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "negative",
        "is_frontier_step": false,
        "rationale": "ΔINS2@1e-6 = -0.010pp (and -0.006pp on second model h1024_b24_e8): definitively proved E094-bnfix's +0.44pp was test-set distribution leakage, NOT a free lever!"
      },
      "provenance": {
        "source_kind": "receipt_json",
        "source_ref": "artifacts/c3_bn_rebuild_wf12m_20261202/receipts/b24_e8_h512_bnfix_svd512.json",
        "checkpoint_sha256": "a69d5e60a009410364680f64c545ca0c156a428e0c345be4c29f5e0660ea5c02"
      }
    },
    {
      "id": "F04_WSD_TAIL_EMA_108",
      "legacy_id": "wsd_b24_e8_tail_ema",
      "campaign": "C3_wide_head_and_fold_108",
      "date": "2026-12-02",
      "axis": "lr_schedule",
      "title": "WSD Schedule + Tail-EMA/SWA @108px",
      "change_summary": "Replace cosine decay with Warmup-Stable-Decay + tail EMA/SWA averaging on F02.",
      "parent_id": "F02_FC2FOLD_B24_SVD512",
      "model": {
        "backbone": "vit_b_ls_reg4_geglu_d32w384_h512",
        "scale": "base",
        "image_size": 108,
        "patch_size": 9,
        "tokens": 144,
        "params_m": null,
        "flops_g": null,
        "train_embed_dim": 1024,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_l2_svd512_l2"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.005,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [
          "wsd",
          "tail_ema"
        ],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 89.2765,
          "tar_1e7": 94.6364,
          "tar_1e6": 97.7297,
          "tar_1e5": 99.1895,
          "tar_1e4": 99.7569,
          "tar_1e3": 99.9391,
          "tar_1e2": 99.9851,
          "rank1": 99.993,
          "rank5": 99.9977,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": 37.3126,
          "tar_1e5": 92.2882,
          "tar_1e4": 95.3554,
          "tar_1e3": 96.7673,
          "tar_1e2": 97.7897
        },
        "diagnostics": {
          "svd_erank": 255.628,
          "svd_retained_energy": 0.9999999557882496,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "promoted",
        "is_frontier_step": false,
        "rationale": "+0.24pp INS2@1e-6 (97.49% -> 97.73%) and +0.45pp @1e-7 at 108px; motivated tail-SWA/EMA adoption in Campaign 4."
      },
      "provenance": {
        "source_kind": "receipt_json",
        "source_ref": "artifacts/c3_wsd_b24_e8_wf12m_20261202/receipts/wsd_tail_ema_svd512.json",
        "checkpoint_sha256": "93d89137dffdd781184d08c726e21c4b380808892c7b76d61eebd86b7aa4c308"
      }
    },
    {
      "id": "F05_SPLITMOE_AUDIT",
      "legacy_id": "splitmoe_routed",
      "campaign": "C3_wide_head_and_fold_108",
      "date": "2026-11-26",
      "axis": "moe",
      "title": "Sharpness-Routed SplitMoE Specialist Audit",
      "change_summary": "Route low-sharpness queries to specialist branch vs base model on canonical INS2 + IJBB.",
      "parent_id": "W03_HEAD1024_SVD512",
      "model": {
        "backbone": "vit_b_splitmoe_routed",
        "scale": "base",
        "image_size": 108,
        "patch_size": 9,
        "tokens": 144,
        "params_m": null,
        "flops_g": null,
        "train_embed_dim": 512,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_512"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 0.1,
        "optimizer": "AdamW",
        "peak_lr": 0.001,
        "pfc_lr_mult": 1.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": null,
          "tar_1e7": null,
          "tar_1e6": null,
          "tar_1e5": 92.1714,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null,
          "rank1": 99.978,
          "rank5": 99.9942,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": null,
          "tar_1e5": 88.9873,
          "tar_1e4": null,
          "tar_1e3": null,
          "tar_1e2": null
        },
        "diagnostics": {
          "svd_erank": null,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "negative",
        "is_frontier_step": false,
        "rationale": "-0.60pp INS2 vs base (92.77% -> 92.17%) for +0.54pp IJBB (88.45% -> 88.99%); closed 4th MoE variant."
      },
      "provenance": {
        "source_kind": "receipt_json",
        "source_ref": "artifacts/c3_splitmoe_20261126/receipts/canonical/summary.json",
        "checkpoint_sha256": null
      }
    },
    {
      "id": "S0_BRIDGE",
      "legacy_id": "vfinal_168_cosine_v2",
      "campaign": "C4_ins2_1e7_frontier",
      "date": "2026-12-03",
      "axis": "baseline",
      "title": "168px Wide-Head SVD512 Bridge (Cosine v2 + Tail-SWA)",
      "change_summary": "Combine 168px Reg4+GeGLU+QK-Norm+NM+Muon+FullPFC with 1024->train-SVD512 and Tail-SWA.",
      "parent_id": "E078",
      "model": {
        "backbone": "vit_b_vfinal_r168_h512",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 97.9,
        "flops_g": 17.49,
        "train_embed_dim": 1024,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_l2_svd512_l2"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.008,
        "pfc_lr_mult": 4.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [
          "tail_swa",
          "svd512_trainfit"
        ],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 91.8759,
          "tar_1e7": 95.6959,
          "tar_1e6": 98.0493,
          "tar_1e5": 99.2618,
          "tar_1e4": 99.7729,
          "tar_1e3": 99.9446,
          "tar_1e2": 99.9884,
          "rank1": 99.9965,
          "rank5": 99.9977,
          "thr_1e7": null
        },
        "ijbb": {
          "tar_1e6": 35.0243,
          "tar_1e5": 93.0769,
          "tar_1e4": 95.667,
          "tar_1e3": 96.7478,
          "tar_1e2": 97.6923
        },
        "diagnostics": {
          "svd_erank": 309.2174,
          "svd_retained_energy": 0.9999966140830229,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "baseline",
        "is_frontier_step": true,
        "rationale": "Matched E078 at 1e-7 (95.70%) and pushed 1e-8 to 91.88% with lossless train-SVD512; WSD@168 broke to 94.09% and was diagnosed."
      },
      "provenance": {
        "source_kind": "receipt_json",
        "source_ref": "artifacts/c3_vfinal_168_wf12m_20261203/receipts/vfinal_168_cosine_v2_tail_swa.json",
        "checkpoint_sha256": "49528786a7541964ddb7c0f4086d567b01bcd00af6464dabcce32c462dbced7e"
      }
    },
    {
      "id": "S0_A1",
      "legacy_id": "A1",
      "campaign": "C4_ins2_1e7_frontier",
      "date": "2026-12-05",
      "axis": "wide_head_svd",
      "title": "Stage 0 A1: Clean 168px Anchor (h1024 + Tail-SWA, Beats 388M XL)",
      "change_summary": "Clean h1024 first-proj -> 1024 BN2 -> train-SVD512 anchor (accum=4, cosine, tail-SWA).",
      "parent_id": "S0_BRIDGE",
      "model": {
        "backbone": "vit_b_vfinal_r168_h1024",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 99.0,
        "flops_g": 17.52,
        "train_embed_dim": 1024,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_l2_svd512_l2"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.008,
        "pfc_lr_mult": 4.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [
          "tail_swa",
          "accum=4"
        ],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 91.5423,
          "tar_1e7": 95.9224,
          "tar_1e6": 98.2436,
          "tar_1e5": 99.3514,
          "tar_1e4": 99.8042,
          "tar_1e3": 99.9535,
          "tar_1e2": 99.9892,
          "rank1": 99.9977,
          "rank5": 99.9988,
          "thr_1e7": 0.4584
        },
        "ijbb": {
          "tar_1e6": 36.6018,
          "tar_1e5": 93.4177,
          "tar_1e4": 95.5015,
          "tar_1e3": 96.6894,
          "tar_1e2": 97.6144
        },
        "diagnostics": {
          "svd_erank": 354.0065,
          "svd_retained_energy": 0.9999883963600988,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "promoted",
        "is_frontier_step": true,
        "rationale": "New Base & cross-scale record: 95.9224% @1e-7 (+0.22pp vs E078, +0.11pp over 388M XL E094) + 93.42% IJBB@1e-5."
      },
      "provenance": {
        "source_kind": "receipt_json",
        "source_ref": "artifacts/ins2_1e7_stage0_20261204/receipts/a1_clean_anchor_168/eval_168/tail_swa/svd_eval_summary.json",
        "checkpoint_sha256": "67370937d6052d2c05dd03e0c162b4473945653ee5d3605cede3cc977ad4dd4c"
      }
    },
    {
      "id": "S0_A2",
      "legacy_id": "A2",
      "campaign": "C4_ins2_1e7_frontier",
      "date": "2026-12-05",
      "axis": "optimizer",
      "title": "Stage 0 A2: Update-4x (accum=1, 31k steps) + Cautious Weight Decay",
      "change_summary": "4x optimizer updates (accum=1) + Cautious Weight Decay (CWD) on A1.",
      "parent_id": "S0_A1",
      "model": {
        "backbone": "vit_b_vfinal_r168_h1024",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 99.0,
        "flops_g": 17.52,
        "train_embed_dim": 1024,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_l2_svd512_l2"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.008,
        "pfc_lr_mult": 4.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [
          "accum=1",
          "cautious_wd",
          "tail_swa"
        ],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 91.6527,
          "tar_1e7": 95.8687,
          "tar_1e6": 98.2671,
          "tar_1e5": 99.3614,
          "tar_1e4": 99.8099,
          "tar_1e3": 99.9541,
          "tar_1e2": 99.9895,
          "rank1": 99.9965,
          "rank5": 99.9988,
          "thr_1e7": 0.4465
        },
        "ijbb": {
          "tar_1e6": 34.333,
          "tar_1e5": 93.2717,
          "tar_1e4": 95.6865,
          "tar_1e3": 96.6991,
          "tar_1e2": 97.6047
        },
        "diagnostics": {
          "svd_erank": 405.8808,
          "svd_retained_energy": 0.99942165376503,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "record",
        "is_frontier_step": false,
        "rationale": "Crushed negative tail (thr@1e-7 -0.0116, erank 354->406) and set @1e-8 (91.65%)/@1e-6 (98.27%)/@1e-5 (99.36%), while D0 autopsy caught gen_std widening -> cured in Stage 1 B4."
      },
      "provenance": {
        "source_kind": "receipt_json",
        "source_ref": "artifacts/ins2_1e7_stage0_20261204/receipts/a2_update4x_cwd_168/eval_168/tail_swa/svd_eval_summary.json",
        "checkpoint_sha256": "b184229275e737ffc921208b80ff17dfae54227612e182822065e6cd09fe8cdb"
      }
    },
    {
      "id": "S0_A2b",
      "legacy_id": "A2b",
      "campaign": "C4_ins2_1e7_frontier",
      "date": "2026-12-05",
      "axis": "lr_schedule",
      "title": "Stage 0 A2b: Update-4x + CWD + WSD Schedule",
      "change_summary": "Swap cosine -> WSD decay on A2.",
      "parent_id": "S0_A2",
      "model": {
        "backbone": "vit_b_vfinal_r168_h1024",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": 99.0,
        "flops_g": 17.52,
        "train_embed_dim": 1024,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_l2_svd512_l2"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.008,
        "pfc_lr_mult": 4.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [
          "accum=1",
          "cautious_wd",
          "wsd",
          "tail_swa"
        ],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 91.3679,
          "tar_1e7": 95.7074,
          "tar_1e6": 98.1771,
          "tar_1e5": 99.3397,
          "tar_1e4": 99.8027,
          "tar_1e3": 99.9509,
          "tar_1e2": 99.9903,
          "rank1": 99.9965,
          "rank5": 99.9988,
          "thr_1e7": 0.4415
        },
        "ijbb": {
          "tar_1e6": 35.443,
          "tar_1e5": 93.2327,
          "tar_1e4": 95.6767,
          "tar_1e3": 96.7381,
          "tar_1e2": 97.5852
        },
        "diagnostics": {
          "svd_erank": 457.4993,
          "svd_retained_energy": 0.9983910447106191,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "negative",
        "is_frontier_step": false,
        "rationale": "Highest erank (457.5) and lowest thr (0.4415), but -0.16pp @1e-7 vs cosine A2 due to higher genuine variance."
      },
      "provenance": {
        "source_kind": "receipt_json",
        "source_ref": "artifacts/ins2_1e7_stage0_20261204/receipts/a2_update4x_cwd_wsd_168/eval_168/tail_swa/svd_eval_summary.json",
        "checkpoint_sha256": "c2d5f1c5921957e3b9052923d2d516c67bf9d2c54c7c27c5e686363da03bbfa1"
      }
    },
    {
      "id": "S1_B1",
      "legacy_id": "B1",
      "campaign": "C4_ins2_1e7_frontier",
      "date": "2026-12-07",
      "axis": "augmentation",
      "title": "Stage 1 B1: A1 + CWD + Alignment Jitter + ε-Softmax(0.015)",
      "change_summary": "Synthesize A1 accum=4 with CWD + mild affine alignment jitter + ε-Softmax(0.015) at 0% extra FLOPs.",
      "parent_id": "S0_A1",
      "model": {
        "backbone": "vit_b_vfinal_r168_h1024",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": null,
        "flops_g": 17.52,
        "train_embed_dim": 1024,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_l2_svd512_l2"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.008,
        "pfc_lr_mult": 4.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [
          "cautious_wd",
          "align_jitter",
          "eps=0.015"
        ],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 91.6381,
          "tar_1e7": 96.0042,
          "tar_1e6": 98.3046,
          "tar_1e5": 99.3703,
          "tar_1e4": 99.8073,
          "tar_1e3": 99.9538,
          "tar_1e2": 99.99,
          "rank1": 99.9965,
          "rank5": 99.9988,
          "thr_1e7": 0.4475
        },
        "ijbb": {
          "tar_1e6": 37.4878,
          "tar_1e5": 93.184,
          "tar_1e4": 95.628,
          "tar_1e3": 96.7478,
          "tar_1e2": 97.6826
        },
        "diagnostics": {
          "svd_erank": 369.6856,
          "svd_retained_energy": 0.9999811608728942,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "promoted",
        "is_frontier_step": true,
        "rationale": "First ViT-B to break 96% @1e-7 (96.0042%, +0.082pp vs A1) and 98.31% @1e-6."
      },
      "provenance": {
        "source_kind": "receipt_json",
        "source_ref": "artifacts/ins2_1e7_stage1_20261205/receipts_all4/b1_a1cwd_align_ls_168/final/svd_eval_summary.json",
        "checkpoint_sha256": "4051f075fd1e053b482e8bdd564d3a6791893ad21433c247fd642f496602ddd2"
      }
    },
    {
      "id": "S1_B2",
      "legacy_id": "B2",
      "campaign": "C4_ins2_1e7_frontier",
      "date": "2026-12-07",
      "axis": "loss_margin",
      "title": "Stage 1 B2: B1 + Isotropic-Tail & Hard-Prototype Repulsion",
      "change_summary": "Add cross-GPU mean-centering + Wang-Isola uniformity (t=20) + PFC prototype repulsion on B1.",
      "parent_id": "S1_B1",
      "model": {
        "backbone": "vit_b_vfinal_r168_h1024",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": null,
        "flops_g": 17.52,
        "train_embed_dim": 1024,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_l2_svd512_l2"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.008,
        "pfc_lr_mult": 4.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [
          "cautious_wd",
          "align_jitter",
          "eps=0.015",
          "isotail_proto"
        ],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 91.2664,
          "tar_1e7": 95.9444,
          "tar_1e6": 98.3246,
          "tar_1e5": 99.3747,
          "tar_1e4": 99.8046,
          "tar_1e3": 99.9519,
          "tar_1e2": 99.9899,
          "rank1": 99.9988,
          "rank5": 99.9988,
          "thr_1e7": 0.4483
        },
        "ijbb": {
          "tar_1e6": 36.3486,
          "tar_1e5": 93.1451,
          "tar_1e4": 95.5891,
          "tar_1e3": 96.7965,
          "tar_1e2": 97.702
        },
        "diagnostics": {
          "svd_erank": 370.1609,
          "svd_retained_energy": 0.9999809676414606,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "negative",
        "is_frontier_step": false,
        "rationale": "Lost -0.06pp @1e-7 and -0.37pp @1e-8 vs B1 without improving centered_erank; cleanly dropped."
      },
      "provenance": {
        "source_kind": "receipt_json",
        "source_ref": "artifacts/ins2_1e7_stage1_20261205/receipts_all4/b2_isotail_proto_168/final/svd_eval_summary.json",
        "checkpoint_sha256": "aa9ac7352326cd94d52b6761cbe042b3f260d08ccef42027b64eb9cd952eb6cf"
      }
    },
    {
      "id": "S1_B3",
      "legacy_id": "B3",
      "campaign": "C4_ins2_1e7_frontier",
      "date": "2026-12-07",
      "axis": "attention",
      "title": "Stage 1 B3: Channel-Gated SDPA + L24/28/32 Multi-Layer Fusion + Head-2048->SVD512",
      "change_summary": "Revive E091 channel-gated attention + 3-layer geometric fusion (L24/28/32) + foldable 2048-d head -> SVD512 (+6.1% FLOPs).",
      "parent_id": "S1_B1",
      "model": {
        "backbone": "vit_b_s1_cg_mlf_r168_h1024",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": null,
        "flops_g": 18.59,
        "train_embed_dim": 2048,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_l2_svd512_l2"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.008,
        "pfc_lr_mult": 4.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [
          "cgate_sdpa",
          "mlf_3tap",
          "head_2048",
          "tail_swa"
        ],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 92.5753,
          "tar_1e7": 96.3995,
          "tar_1e6": 98.5085,
          "tar_1e5": 99.4677,
          "tar_1e4": 99.8361,
          "tar_1e3": 99.9586,
          "tar_1e2": 99.9909,
          "rank1": 99.9988,
          "rank5": 99.9988,
          "thr_1e7": 0.444
        },
        "ijbb": {
          "tar_1e6": 38.0136,
          "tar_1e5": 92.853,
          "tar_1e4": 95.6183,
          "tar_1e3": 96.7283,
          "tar_1e2": 97.7507
        },
        "diagnostics": {
          "svd_erank": 386.4179,
          "svd_retained_energy": 0.9999832097731934,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "promoted",
        "is_frontier_step": true,
        "rationale": "Breakthrough +0.477pp @1e-7 (96.3995%), +1.03pp @1e-8 (92.58%, final 92.65%), first >98.5% @1e-6 (98.51%); slashed missed positives by 11,013 pairs (gen_std 0.0993)."
      },
      "provenance": {
        "source_kind": "receipt_json",
        "source_ref": "artifacts/ins2_1e7_stage1_20261205/receipts_all4/b3_cgate_mlf_e2048_168/tail_swa/svd_eval_summary.json",
        "checkpoint_sha256": "c61eb303fb1cf989d6808c888301151faac8d28a7725dd747cb797ddbc045290"
      }
    },
    {
      "id": "S1_B4",
      "legacy_id": "B4",
      "campaign": "C4_ins2_1e7_frontier",
      "date": "2026-12-07",
      "axis": "optimizer",
      "title": "Stage 1 B4: Update-4x (accum=1) + Patch-Embed Muon (0% Extra FLOPs)",
      "change_summary": "Combine B1 regularizers with Update-4x (31k updates) and Muon on patch embedding at 0% extra FLOPs.",
      "parent_id": "S1_B1",
      "model": {
        "backbone": "vit_b_vfinal_r168_h1024",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": null,
        "flops_g": 17.52,
        "train_embed_dim": 1024,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_l2_svd512_l2"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.008,
        "pfc_lr_mult": 4.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [
          "accum=1",
          "patch_muon",
          "cautious_wd",
          "align_jitter",
          "eps=0.015",
          "tail_swa"
        ],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 92.3901,
          "tar_1e7": 96.2031,
          "tar_1e6": 98.4184,
          "tar_1e5": 99.4207,
          "tar_1e4": 99.8273,
          "tar_1e3": 99.9579,
          "tar_1e2": 99.9911,
          "rank1": 99.9965,
          "rank5": 99.9977,
          "thr_1e7": 0.4385
        },
        "ijbb": {
          "tar_1e6": 37.0983,
          "tar_1e5": 92.8919,
          "tar_1e4": 95.7838,
          "tar_1e3": 96.777,
          "tar_1e2": 97.6144
        },
        "diagnostics": {
          "svd_erank": 415.1574,
          "svd_retained_energy": 0.9991576037961785,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "promoted",
        "is_frontier_step": false,
        "rationale": "0%-FLOPs record: 96.2031% @1e-7 (+0.281pp vs A1), lowest thr@1e-7 (0.4385), erank 415.2. Orthogonal to B3's positive-side gains!"
      },
      "provenance": {
        "source_kind": "receipt_json",
        "source_ref": "artifacts/ins2_1e7_stage1_20261205/receipts_all4/b4_update4x_patchmuon_168/tail_swa/svd_eval_summary.json",
        "checkpoint_sha256": "8143031d3e732c928042f988219c2139f645f5bd85cdff50af73a6756e8ebec4"
      }
    },
    {
      "id": "S2_C1",
      "legacy_id": "C1",
      "campaign": "C4_ins2_1e7_frontier",
      "date": "2026-12-07",
      "axis": "synthesis",
      "title": "Stage 2 C1: B3 + B4 Grand Synthesis Base",
      "change_summary": "Synthesize B3 backbone (CGate+MLF+Head2048) with B4 optimization (Update-4x + Patch-Muon + CWD + align + eps=0.015).",
      "parent_id": "S1_B3",
      "model": {
        "backbone": "vit_b_s1_cg_mlf_r168_h1024",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": null,
        "flops_g": 18.59,
        "train_embed_dim": 2048,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_l2_svd512_l2"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.008,
        "pfc_lr_mult": 4.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [
          "b3_b4_synth",
          "tail_swa"
        ],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 92.7665,
          "tar_1e7": 96.2657,
          "tar_1e6": 98.5178,
          "tar_1e5": 99.4715,
          "tar_1e4": 99.8444,
          "tar_1e3": 99.961,
          "tar_1e2": 99.9915,
          "rank1": 99.9988,
          "rank5": 99.9988,
          "thr_1e7": 0.4363
        },
        "ijbb": {
          "tar_1e6": 35.1704,
          "tar_1e5": 92.7751,
          "tar_1e4": 95.5891,
          "tar_1e3": 96.7381,
          "tar_1e2": 97.5657
        },
        "diagnostics": {
          "svd_erank": 433.5346,
          "svd_retained_energy": 0.9998387652229573,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "neutral",
        "is_frontier_step": false,
        "rationale": "Pushed @1e-8 to 92.77% and erank to 433.5 (96.27% @1e-7); served as the clean Stage 2 launchpad for C2-C5."
      },
      "provenance": {
        "source_kind": "receipt_json",
        "source_ref": "artifacts/ins2_1e7_stage2_20261207/c1_b3_b4_synth_168/tail_swa/svd_eval_summary.json",
        "checkpoint_sha256": "eda2704244649c97b4e850f2f9a63bf2c026b4a1525eef82ad046d71b29b90c9"
      }
    },
    {
      "id": "S2_C2",
      "legacy_id": "C2",
      "campaign": "C4_ins2_1e7_frontier",
      "date": "2026-12-07",
      "axis": "attention",
      "title": "Stage 2 C2: C1 + ViT-8R (8 Registers) + 4-Tap Fusion (L20/24/28/32)",
      "change_summary": "Expand 4->8 register tokens (FG 2026 ViT-8R) + 4-layer geometric readout (L20/24/28/32).",
      "parent_id": "S2_C1",
      "model": {
        "backbone": "vit_b_s2_8r_cg_mlf4_r168_h1024",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": null,
        "flops_g": 19.11,
        "train_embed_dim": 2048,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_l2_svd512_l2"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.008,
        "pfc_lr_mult": 4.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [
          "vit_8r",
          "mlf_4tap",
          "tail_swa"
        ],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 92.6114,
          "tar_1e7": 96.5144,
          "tar_1e6": 98.5473,
          "tar_1e5": 99.4891,
          "tar_1e4": 99.8457,
          "tar_1e3": 99.9632,
          "tar_1e2": 99.9918,
          "rank1": 99.9988,
          "rank5": 99.9988,
          "thr_1e7": 0.434
        },
        "ijbb": {
          "tar_1e6": 37.6241,
          "tar_1e5": 93.0282,
          "tar_1e4": 95.6865,
          "tar_1e3": 96.7868,
          "tar_1e2": 97.6436
        },
        "diagnostics": {
          "svd_erank": 433.9958,
          "svd_retained_energy": 0.9998336935451235,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "promoted",
        "is_frontier_step": true,
        "rationale": "+0.24pp @1e-7 over C1 (96.51%), 98.55% @1e-6, 99.49% @1e-5, IJBB@1e-5 recovered +0.25pp to 93.03% (final 93.08%)."
      },
      "provenance": {
        "source_kind": "receipt_json",
        "source_ref": "artifacts/ins2_1e7_stage2_20261207/c2_c1_vit8r_mlf4_168/tail_swa/svd_eval_summary.json",
        "checkpoint_sha256": "f4a8187a5fc357a7b329c421d81bc162f23b742e9bdb6ddfb77cedd1e68457c3"
      }
    },
    {
      "id": "S2_C3",
      "legacy_id": "C3",
      "campaign": "C4_ins2_1e7_frontier",
      "date": "2026-12-07",
      "axis": "loss_margin",
      "title": "Stage 2 C3: C1 + ViT-HarDis Hard-Negative Attention Decorrelation (0% Infer Cost)",
      "change_summary": "Decorrelate late-block (L24-31) attention heads on hard impostors identified free from 100% PFC.",
      "parent_id": "S2_C1",
      "model": {
        "backbone": "vit_b_s1_cg_mlf_r168_h1024",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": null,
        "flops_g": 18.59,
        "train_embed_dim": 2048,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_l2_svd512_l2"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.008,
        "pfc_lr_mult": 4.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [
          "vit_hardis",
          "tail_swa"
        ],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 92.4742,
          "tar_1e7": 96.4474,
          "tar_1e6": 98.5707,
          "tar_1e5": 99.4949,
          "tar_1e4": 99.8507,
          "tar_1e3": 99.9641,
          "tar_1e2": 99.9923,
          "rank1": 99.9988,
          "rank5": 99.9988,
          "thr_1e7": 0.4347
        },
        "ijbb": {
          "tar_1e6": 37.4684,
          "tar_1e5": 93.4761,
          "tar_1e4": 95.7254,
          "tar_1e3": 96.7868,
          "tar_1e2": 97.6339
        },
        "diagnostics": {
          "svd_erank": 434.2601,
          "svd_retained_energy": 0.9998306606931254,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "promoted",
        "is_frontier_step": false,
        "rationale": "+0.18pp @1e-7 over C1 (96.45%), 98.57% @1e-6, 99.49% @1e-5, and huge +0.70pp IJBB@1e-5 surge to 93.48% at 0% inference overhead!"
      },
      "provenance": {
        "source_kind": "receipt_json",
        "source_ref": "artifacts/ins2_1e7_stage2_20261207/c3_c1_hardis_168/tail_swa/svd_eval_summary.json",
        "checkpoint_sha256": "ce56f6ff8b7a80b50d7188e90bd77202b75b54ceb0868ec68f24854c7bcc725e"
      }
    },
    {
      "id": "S2_C4",
      "legacy_id": "C4",
      "campaign": "C4_ins2_1e7_frontier",
      "date": "2026-12-07",
      "axis": "wide_head_svd",
      "title": "Stage 2 C4: C1 + Foldable Head-4096 -> Train-SVD512 (Pure 10ep Record)",
      "change_summary": "Widen training classification head to 4096-d (1024->4096->SVD512, 0% extra inference cost).",
      "parent_id": "S2_C1",
      "model": {
        "backbone": "vit_b_s1_cg_mlf_r168_h1024",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": null,
        "flops_g": 18.59,
        "train_embed_dim": 4096,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_l2_svd512_l2"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.008,
        "pfc_lr_mult": 4.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [
          "head_4096",
          "svd512_trainfit",
          "tail_swa"
        ],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 93.1597,
          "tar_1e7": 96.675,
          "tar_1e6": 98.618,
          "tar_1e5": 99.5127,
          "tar_1e4": 99.8521,
          "tar_1e3": 99.9643,
          "tar_1e2": 99.9913,
          "rank1": 99.9977,
          "rank5": 99.9988,
          "thr_1e7": 0.4309
        },
        "ijbb": {
          "tar_1e6": 38.3252,
          "tar_1e5": 92.7556,
          "tar_1e4": 95.6962,
          "tar_1e3": 96.8647,
          "tar_1e2": 97.6631
        },
        "diagnostics": {
          "svd_erank": 447.2789,
          "svd_retained_energy": 0.9999367494847058,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "promoted",
        "is_frontier_step": true,
        "rationale": "Pure single-generation 10ep record: 93.16% @1e-8, 96.67% @1e-7 (+0.40pp vs C1), 98.62% @1e-6, 99.51% @1e-5."
      },
      "provenance": {
        "source_kind": "receipt_json",
        "source_ref": "artifacts/ins2_1e7_stage2_20261207/c4_c1_head4096_168/tail_swa/svd_eval_summary.json",
        "checkpoint_sha256": "1c1ddc6bc93fca2fece01661b9de318006afe26f52a5518b6b55decd3859b911"
      }
    },
    {
      "id": "S2_C5",
      "legacy_id": "C5",
      "campaign": "C4_ins2_1e7_frontier",
      "date": "2026-12-07",
      "axis": "distillation",
      "title": "Stage 2 C5: WF12M Born-Again Dual-Teacher Self-Distillation (All-Time Champion)",
      "change_summary": "Distill clean-view B3+B4 dual-teacher normalized embeddings & batch relations into single ViT-B C1 student (strictly WF12M, 512-d output).",
      "parent_id": "S2_C1",
      "model": {
        "backbone": "vit_b_s1_cg_mlf_r168_h1024",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": null,
        "flops_g": 18.59,
        "train_embed_dim": 2048,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_l2_svd512_l2"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.008,
        "pfc_lr_mult": 4.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [
          "born_again_kd",
          "dual_teacher_b3_b4",
          "tail_swa"
        ],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 93.4977,
          "tar_1e7": 96.8971,
          "tar_1e6": 98.7391,
          "tar_1e5": 99.5456,
          "tar_1e4": 99.8643,
          "tar_1e3": 99.965,
          "tar_1e2": 99.9921,
          "rank1": 99.9988,
          "rank5": 99.9988,
          "thr_1e7": 0.4209
        },
        "ijbb": {
          "tar_1e6": 38.705,
          "tar_1e5": 93.2425,
          "tar_1e4": 95.8033,
          "tar_1e3": 96.9328,
          "tar_1e2": 97.556
        },
        "diagnostics": {
          "svd_erank": 560.5252,
          "svd_retained_energy": 0.9301975746153739,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "record",
        "is_frontier_step": true,
        "rationale": "ALL-TIME PROJECT CHAMPION (zero test leakage, 512-d ViT-B): 93.50% @1e-8, 96.90% @1e-7 (final 96.91%), 98.74% @1e-6, 99.55% @1e-5 (+8.61pp vs E000!), IJBB@1e-4 95.80% (ema 95.82%) & IJBB@1e-5 93.24% (final 93.35%), erank 560.5."
      },
      "provenance": {
        "source_kind": "receipt_json",
        "source_ref": "artifacts/ins2_1e7_stage2_20261207/c5_c1_b3b4_kd_168/tail_swa/svd_eval_summary.json",
        "checkpoint_sha256": "75c640a7dce6fc137c4a2455bd7faa6904fd6f18699e7842c5ad21bc13d1630b"
      }
    },
    {
      "id": "S3_D1",
      "legacy_id": "D1",
      "campaign": "C4_ins2_1e7_frontier",
      "date": "2026-12-08",
      "axis": "synthesis",
      "title": "Stage 3 D1: Pure-Training Grand Synthesis (C2 + C3 + C4)",
      "change_summary": "Combine ViT-8R+MLF4 (C2) + ViT-HarDis (C3) + Head-4096 (C4) without distillation.",
      "parent_id": "S2_C4",
      "model": {
        "backbone": "vit_b_s2_8r_cg_mlf4_r168_h1024",
        "scale": "base",
        "image_size": 168,
        "patch_size": 14,
        "tokens": 144,
        "params_m": null,
        "flops_g": 19.11,
        "train_embed_dim": 4096,
        "eval_embed_dim": 512,
        "eval_readout": "bn2_l2_svd512_l2"
      },
      "training": {
        "dataset": "WF12M",
        "epochs": 10.0,
        "pfc_sample_rate": 1.0,
        "optimizer": "MuonHybrid",
        "peak_lr": 0.008,
        "pfc_lr_mult": 4.0,
        "loss": "CosFace(m=0.4,s=64)",
        "batch_effective": 16384,
        "extra_flags": [
          "vit_8r",
          "mlf_4tap",
          "vit_hardis",
          "head_4096"
        ],
        "status": "completed"
      },
      "metrics": {
        "ins2": {
          "tar_1e8": 92.6441,
          "tar_1e7": 96.6275,
          "tar_1e6": 98.623,
          "tar_1e5": 99.5052,
          "tar_1e4": 99.8551,
          "tar_1e3": 99.964,
          "tar_1e2": 99.9919,
          "rank1": 99.9988,
          "rank5": 99.9988,
          "thr_1e7": 0.4333
        },
        "ijbb": {
          "tar_1e6": 36.407,
          "tar_1e5": 92.9309,
          "tar_1e4": 95.6767,
          "tar_1e3": 96.8354,
          "tar_1e2": 97.741
        },
        "diagnostics": {
          "svd_erank": 445.2585,
          "svd_retained_energy": 0.9999377521654983,
          "throughput_sps": null,
          "wall_hours": null,
          "amp_skips": null
        }
      },
      "verdict": {
        "status": "neutral",
        "is_frontier_step": false,
        "rationale": "96.63% @1e-7, 98.62% @1e-6, 99.51% @1e-5, IJBB@1e-5 92.93% — matched C4 plateau without stacking additively, confirming Born-Again KD (C5 / Stage 4) as the primary next lever."
      },
      "provenance": {
        "source_kind": "receipt_json",
        "source_ref": "artifacts/ins2_1e7_stage3_20261208/d1_c2c3c4_synth_168/final/svd_eval_summary.json",
        "checkpoint_sha256": "1e9cd218610bf2509e3088d7654c7d3a6c9460f40da5529e74408d32e766afe3"
      }
    }
  ]
};
