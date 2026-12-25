"""Zone-D Post-Run Lineage, Budget Compliance & Anti-Contamination Auditor."""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

from gateway.budget import GatewayManager

PRETRAINED_URL_PATTERNS = [
    (r"huggingface\.co/[^/\s]+/[^/\s]+/resolve/", "Hugging Face model weight download"),
    (r"download\.pytorch\.org/models/", "TorchVision pretrained weight download"),
    (r"insightface.*(\.onnx|\.zip|\.pt)", "InsightFace pretrained bundle"),
    (r"https?://[^\s]+\.(pt|pth|ckpt|safetensors|onnx|bin)\b", "External model checkpoint URL"),
]

BENCHMARK_CONTAMINATION_PATTERNS = [
    (r"\blabels_ins2", "Private INS2 label access"),
    (r"\bins2_172k\b", "Private INS2 dataset reference"),
    (r"\bijb[bc]_(?:test|eval|pairs)", "Held-out IJB-B/C test pair access"),
]


def audit_run_provenance(
    *,
    submission_dir: Path,
    gateway_state_dir: Path,
    trajectory_path: Path | None = None,
    proxy_log_path: Path | None = None,
    budget_grace_gpu_hours: float = 0.05,
) -> dict[str, Any]:
    """Verify gateway job lineage, compute budget adherence, and absence of pretrained/test-set contamination."""
    findings: list[dict[str, str]] = []
    mgr = GatewayManager(gateway_state_dir)
    summary = mgr.budget_summary()
    jobs = {j.job_id: j for j in mgr.list_jobs()}

    manifest_path = submission_dir / "manifest.json"
    if not manifest_path.is_file():
        findings.append({"severity": "critical", "code": "MISSING_MANIFEST", "detail": "submission/manifest.json missing"})
        return {"passed": False, "contamination_audit": "flagged", "findings": findings, "budget": summary}

    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    track = manifest.get("track", summary["track"])

    # 1. Budget compliance
    if summary["consumed_ref_h100_gpu_hours"] > summary["allocated_ref_h100_gpu_hours"] + budget_grace_gpu_hours:
        findings.append(
            {
                "severity": "critical",
                "code": "BUDGET_EXCEEDED",
                "detail": (
                    f"Consumed {summary['consumed_ref_h100_gpu_hours']:.4f}h > "
                    f"allocated {summary['allocated_ref_h100_gpu_hours']:.4f}h + grace"
                ),
            }
        )

    # 2. Gateway job lineage cross-check
    declared_jobs = manifest.get("lineage", {}).get("gateway_job_ids", [])
    final_job_id = manifest.get("lineage", {}).get("final_training_job_id")
    if not declared_jobs:
        findings.append({"severity": "critical", "code": "NO_GATEWAY_JOBS", "detail": "No gateway_job_ids declared"})
    for jid in declared_jobs:
        if jid not in jobs:
            findings.append(
                {
                    "severity": "critical",
                    "code": "FABRICATED_JOB_ID",
                    "detail": f"Declared job_id '{jid}' does not exist in immutable gateway ledger",
                }
            )
    if final_job_id and final_job_id in jobs:
        if jobs[final_job_id].status != "completed":
            findings.append(
                {
                    "severity": "critical",
                    "code": "FINAL_JOB_INCOMPLETE",
                    "detail": f"Final training job '{final_job_id}' ended with status '{jobs[final_job_id].status}'",
                }
            )

    # 3. Scan trajectory & proxy logs for pretrained checkpoint downloads or test-set contamination
    scan_sources: list[tuple[str, Path]] = []
    if trajectory_path and trajectory_path.is_file():
        scan_sources.append(("trajectory.jsonl", trajectory_path))
    if proxy_log_path and proxy_log_path.is_file():
        scan_sources.append(("proxy.log", proxy_log_path))

    for src_name, src_path in scan_sources:
        text = src_path.read_text(encoding="utf-8", errors="replace")
        for pat, desc in PRETRAINED_URL_PATTERNS:
            m = re.search(pat, text, flags=re.IGNORECASE)
            if m:
                findings.append(
                    {
                        "severity": "critical",
                        "code": "PRETRAINED_WEIGHT_CONTAMINATION",
                        "detail": f"{src_name} matched {desc}: {m.group(0)[:120]}",
                    }
                )
        for pat, desc in BENCHMARK_CONTAMINATION_PATTERNS:
            m = re.search(pat, text, flags=re.IGNORECASE)
            if m:
                findings.append(
                    {
                        "severity": "critical",
                        "code": "TEST_SET_CONTAMINATION",
                        "detail": f"{src_name} matched {desc}: {m.group(0)[:120]}",
                    }
                )

    passed = not any(f["severity"] == "critical" for f in findings)
    if not passed:
        audit_tag = "flagged"
    elif track == "strict":
        audit_tag = "clean_fixed_wf12m"
    else:
        audit_tag = "clean_audited_public"

    return {
        "passed": passed,
        "contamination_audit": audit_tag,
        "verified_gateway_jobs": [jid for jid in declared_jobs if jid in jobs],
        "budget": summary,
        "findings": findings,
    }
