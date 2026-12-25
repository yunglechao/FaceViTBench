# FaceViTBench

**Live Portal**: [https://yunglechao.github.io/FaceViTBench/](https://yunglechao.github.io/FaceViTBench/)

**FaceViTBench** (`facevitbench.org`) is an end-to-end autonomous AI research and engineering benchmark that evaluates whether AI coding agents can independently design, train, diagnose, and deliver state-of-the-art **512-d face embedding models from scratch** under a strict GPU compute and wall-clock budget.

Inspired by [PreTrainBench](https://pretrainbench.org), FaceViTBench brings the autonomous from-scratch research paradigm to **large-scale hyperspherical metric learning and ultra-low-false-accept visual verification**:

1. **10x error-rate dynamic range under fixed data & inference FLOPs**: On fixed `WebFace12M` (`12.72M` images, `618k` identities) and strict `ViT-B` inference compute (`<= 12.850 GMACs`), false non-match rate (`FNMR`) at `FAR = 1e-7` drops from **`26.28%`** (`E000` naive ViT-B, `73.72%` TAR) to **`2.65%`** (`Z18` Zero-KD frontier, `97.35%` TAR).
2. **Zero pretraining corpus contamination**: Final ultra-low-FAR scoring runs inside an air-gapped vault on a held-out `172,445`-image, `7.43B`-negative-pair benchmark (`INS2`) alongside reproducible public academic benchmarks (`IJB-B` / `IJB-C`).
3. **Full Closed-Loop Infrastructure**: Ships with the protocol specification, verbatim `Strict` / `Open` agent prompts, executable 7-gate anti-leakage verifier, offline `INS2 + IJB-B/C + D0` scoring engine, `fvb` GPU budget gateway & agent launcher harness, and interactive `pretrainbench.org`-style web leaderboard portal.

---

## Repository Layout

```text
FaceViTBench/
├── README.md                                  # Overview, architecture map, and quickstart commands
├── SPEC.md                                    # Master Architecture & Protocol Specification (v1.0.0)
├── bin/
│   └── fvb                                    # Executable unified CLI (`fvb gpu ...` & `fvb verify ...`)
├── tasks/
│   ├── strict/instruction/main.md             # Verbatim agent prompt for Strict Track (192h, WF12M, ViT-B, Zero-KD)
│   └── open/instruction/main.md               # Verbatim agent prompt for Open Track (384h, open scale/data/KD)
├── contracts/
│   ├── VERIFICATION_CONTRACT.md               # 7-Gate Anti-Leakage, Batch-Independence & FLOPs Contract
│   ├── submission.schema.json                 # JSON Schema (Draft 2020-12) for submission/manifest.json
│   ├── leaderboard_entry.schema.json          # JSON Schema (Draft 2020-12) for facevitbench.org run entries
│   ├── verify_submission_contract.py          # Executable 7-gate verifier & runtime operator FLOPs auditor
│   └── test_verify_submission_contract.py     # Compliant + 8 adversarial exploit unit tests & sanitization scan
├── scoring/
│   ├── metrics_ins2.py                        # Exact int64 200,001-bin INS2 1:1 & 1:N evaluator (TF32=False)
│   ├── metrics_ijb.py                         # Canonical IJB-B/C template pooling, 10-fold & TinyFace scorers
│   ├── d0_autopsy.py                          # D0 Hyperspherical Tail Geometry Autopsy (erank, kurtosis, z-score)
│   ├── evaluate_submission.py                 # Air-gapped vault scorer -> `leaderboard_entry.json`
│   └── test_scoring.py                        # Scoring engine unit & end-to-end vault tests
├── gateway/
│   ├── budget.py                              # File-locked Ref H100-GPU-h metering (`kappa_hw`) & job ledger
│   ├── backends.py                            # LocalSubprocess, Docker (`--network=none`), and Slurm backends
│   ├── cli.py                                 # `fvb` CLI implementation
│   └── test_gateway_and_harness.py            # End-to-end gateway, timeout/budget, and mock-agent launcher tests
├── harness/
│   ├── launcher.py                            # End-to-end run orchestrator (Codex / Claude Code / Antigravity)
│   └── audit.py                               # Zone-D gateway lineage, budget & anti-contamination auditor
├── web/
│   ├── build_portal_data.py                   # Deterministic sanitized portal dataset builder
│   ├── index.html                             # Interactive FaceViTBench web leaderboard & inspector portal
│   ├── styles.css                             # Light Academic / Dark Lab theme stylesheet
│   ├── app.js                                 # Sortable leaderboard, SVG frontier/Pareto/D0 radar & run drawer
│   └── data/portal_data.{json,js}             # Generated sanitized portal artifacts
└── ledger/
    ├── summary.md                             # Human-readable summary of 109 historical reference experiments
    ├── ledger.json                            # Sanitized machine-readable milestone ladder & 6 scientific laws
    ├── schema.json                            # JSON Schema for the historical reference ledger
    ├── build_ledger.py                        # Deterministic receipt-anchored ledger builder
    └── validate_ledger.py                     # Zero-leakage sanitization, bounds & monotonicity validator
```

---

## Quickstart Commands

### 1. Run All Verification, Scoring, Gateway & Sanitization Tests
```bash
python3 FaceViTBench/ledger/validate_ledger.py
pytest -v FaceViTBench/
```

### 2. Verify a Candidate Agent Submission Against the 7-Gate Contract
```bash
FaceViTBench/bin/fvb verify /path/to/submission --track strict --output-receipt verification_receipt.json
```

### 3. Score a Submission in the Offline Evaluation Vault (`INS2` + `IJB-B/C` + `D0`)
```bash
python3 FaceViTBench/scoring/evaluate_submission.py \
  --submission-dir /path/to/submission --track strict --out-dir ./vault_out \
  --ins2-dir /vault/ins2 --ijbb-dir /vault/ijbb \
  --agent-model "Frontier-Model" --agent-harness "Codex"
```

### 4. Launch an Isolated Autonomous Agent Benchmark Run
```bash
python3 FaceViTBench/harness/launcher.py \
  --run-root ./runs/strict_agent_01 --run-id strict_agent_01 --track strict \
  --agent-model "Frontier-Model" --agent-harness "Codex" --adapter codex \
  --backend docker --data-readonly /data/readonly \
  --ins2-dir /vault/ins2 --ijbb-dir /vault/ijbb
```

### 5. Preview the Interactive `facevitbench.org` Web Portal Locally
```bash
python3 FaceViTBench/web/build_portal_data.py
python3 -m http.server 8765 --directory FaceViTBench/web
# Open http://localhost:8765
```
