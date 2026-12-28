# FaceViTBench

FaceViTBench studies 512-dimensional face embeddings and evaluates autonomous training agents under fixed compute budgets. Its two pages answer different questions.

- [Experiment progress](https://yunglechao.github.io/FaceViTBench/) compares historical models, including paired ablations, recent verification results and unsuccessful approaches. Select a point for its measured rates. The download covers the latest evaluation series.
- [Fixed-budget benchmark](https://yunglechao.github.io/FaceViTBench/benchmark.html) ranks audited agent runs separately for [Strict](https://yunglechao.github.io/FaceViTBench/benchmark.html?track=strict) and [Open](https://yunglechao.github.io/FaceViTBench/benchmark.html?track=open). Each leaderboard stays empty until eligible submissions are available.

The benchmark follows the autonomous research format of [PreTrainBench](https://pretrainbench.org). The full evaluation requires organizer access to INS2 and the IJB evaluation sets. The code tests use synthetic fixtures.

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
│   ├── index.html, experiments.js              # Research charts, comparisons and archive
│   ├── benchmark.html, benchmark.js            # Fixed-budget tracks and verified rankings
│   ├── app.js, styles.css                      # Shared navigation styles, theme and dialogs
│   └── data/{experiments,benchmark}.js         # Separate public data files
└── ledger/
    ├── summary.md                             # Human-readable summary of 109 historical reference experiments
    ├── ledger.json                            # Sanitized machine-readable milestone ladder & 6 scientific laws
    ├── schema.json                            # JSON Schema for the historical reference ledger
    ├── published_metrics.csv                  # Approved evaluation summaries only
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
  --run-root ./FaceViTBench/runs/strict_agent_01 --run-id strict_agent_01 --track strict \
  --agent-model "Frontier-Model" --agent-harness "Codex" --adapter codex \
  --backend docker --data-readonly /data/readonly \
  --ins2-dir /vault/ins2 --ijbb-dir /vault/ijbb
```

### 5. Preview the Interactive `facevitbench.org` Web Portal Locally
```bash
python3 FaceViTBench/web/build_portal_data.py
python3 -m http.server 8765 --directory FaceViTBench/web
# Open http://localhost:8765/ and http://localhost:8765/benchmark.html
```


### Updating the two pages

The experiment builder reads the original ledger and the metric-only CSV. The CSV includes two earlier references and eleven newer results. All metric columns use percentages. A missing result stays absent. Never include private experiment directories in the public files.

To include an agent run, place the harness output under `FaceViTBench/runs/<run-id>/`. The builder reads `audit_receipt.json` and the two files `vault_eval/verification_receipt.json` and `vault_eval/leaderboard_entry.json`. It checks the entry type, track, receipts, measured GPU use and score before projecting public fields. Rebuild from the complete set of approved runs and review both generated data files before deploying.
