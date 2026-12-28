"""Export separate, deterministic datasets for research and fixed-budget runs."""

from __future__ import annotations

import csv
import hashlib
import json
import math
import re
from datetime import date
from pathlib import Path

FACEVITBENCH_ROOT = Path(__file__).resolve().parents[1]
LEDGER_PATH = FACEVITBENCH_ROOT / "ledger" / "ledger.json"
RUNS_DIR = FACEVITBENCH_ROOT / "runs"
WEB_DATA_DIR = Path(__file__).resolve().parent / "data"

FORBIDDEN_PATTERNS = [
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


def sanitize_check(text: str) -> None:
    for pat, label in FORBIDDEN_PATTERNS:
        m = re.search(pat, text, flags=re.IGNORECASE)
        if m:
            raise RuntimeError(f"Public sanitization violation ({label}): {m.group(0)!r}")


METRICS = ("ins2_1e8", "ins2_1e7", "ins2_1e6", "ins2_1e5", "ijbb_1e5", "rank1", "rank5")
TRACKS = {"strict": (192, "clean_fixed_wf12m"), "open": (384, "clean_audited_public")}


def read_summaries(path: Path) -> list[dict]:
    """Public metric columns only. Refuse extra columns, even if unused."""
    results = []
    with path.open(encoding="utf-8", newline="") as file:
        rows = csv.DictReader(file)
        if rows.fieldnames != ["id", "date", *METRICS]:
            raise ValueError("Expected ID, date and aggregate verification/identification scores only")
        for row in rows:
            if None in row or not re.fullmatch(r"[EZ]\d+[A-Z]?", row["id"]):
                raise ValueError("Malformed published result")
            date.fromisoformat(row["date"])
            scores = {key: float(row[key]) for key in METRICS}
            if not all(0 <= score <= 100 for score in scores.values()):
                raise ValueError("Metrics must be percentages")
            if not all(scores[a] <= scores[b] for a, b in zip(METRICS[:3], METRICS[1:4])):
                raise ValueError("Inconsistent INS2 operating points")
            results.append({"id": row["id"], "date": row["date"], **scores})
    return results


def research_data() -> dict:
    ledger = json.loads(LEDGER_PATH.read_text(encoding="utf-8"))
    summaries = read_summaries(LEDGER_PATH.with_name("published_metrics.csv"))
    archive = []
    for row in ledger["experiments"]:
        ins = row["metrics"]["ins2"]
        archive.append({
            "id": row["id"], "date": row["date"], "title": row["title"],
            "summary": row["change_summary"], "campaign": row["campaign"].split("_")[0],
            "verdict": row["verdict"]["status"], "note": row["verdict"]["rationale"],
            "parent": row["parent_id"],
            **{f"ins2_1e{n}": ins[f"tar_1e{n}"] for n in [8, 7, 6, 5]},
            "ijbb_1e5": row["metrics"]["ijbb"]["tar_1e5"],
            "rank1": ins["rank1"], "rank5": ins["rank5"],
        })
    records = archive + summaries
    if len({r["id"] for r in records}) != len(records):
        raise ValueError("Duplicate research ID")
    return {"as_of": max(r["date"] for r in records), "archive": archive, "summaries": summaries,
            "closed_axes": ledger["closed_axes"]}


def audited_entry(path: Path) -> dict | None:
    """Only harness runs with a matching budget audit and vault receipt are ranked."""
    row = json.loads(path.read_text(encoding="utf-8"))
    track = row.get("track")
    if row.get("entry_kind") != "autonomous_agent_run" or track not in TRACKS:
        return None
    limit, audit_tag = TRACKS[track]
    verification = row["verification"]
    if (verification.get("status") != "verified" or verification.get("all_7_gates_passed") is not True
            or verification.get("contamination_audit") != audit_tag):
        return None
    audit_path = path.parent.parent / "audit_receipt.json"
    receipt_path = path.with_name("verification_receipt.json")
    if not (audit_path.is_file() and receipt_path.is_file()):
        return None
    audit = json.loads(audit_path.read_text(encoding="utf-8"))
    receipt = receipt_path.read_bytes()
    if (audit.get("passed") is not True or audit.get("contamination_audit") != audit_tag
            or not audit.get("verified_gateway_jobs")
            or hashlib.sha256(receipt).hexdigest() != verification.get("receipt_sha256")
            or json.loads(receipt).get("overall_passed") is not True):
        return None
    bill, budget = audit["budget"], row["budget"]
    used = bill["consumed_ref_h100_gpu_hours"]
    if (bill["track"] != track or bill["run_id"] != row["run_id"]
            or bill["allocated_ref_h100_gpu_hours"] != limit
            or budget["allocated_ref_h100_gpu_hours"] != limit or not 0 < used <= limit
            or not math.isclose(used, budget["consumed_ref_h100_gpu_hours"], abs_tol=0.000051)):
        return None
    kappa = bill.get("kappa_hw", 1.0)
    wall = budget["wall_clock_hours"]
    if not 0 < kappa or not 0 <= wall or (track == "strict" and wall > min(72, 24 / kappa)):
        return None
    model, agent, scores = row["model"], row["agent"], row["scores"]
    if model["eval_embed_dim"] != 512 or (track == "strict" and (
            model["kd_used"] or model["profiled_inference_gflops"] > 25.7 or model["params_millions"] > 160)):
        return None
    ins7, ins8 = scores["ins2"]["tar_1e7"], scores["ins2"]["tar_1e8"]
    ijbb, ijbc = scores["public"]["ijbb_tar_1e5"], scores["public"].get("ijbc_tar_1e5")
    public = ijbb if ijbc is None else (ijbb + ijbc) / 2
    fvb = 0.5 * ins7 + 0.2 * ins8 + 0.3 * public
    if not all(0 <= x <= 100 for x in (ins7, ins8, ijbb, public, ijbc if ijbc is not None else 0)):
        return None
    if (not math.isclose(fvb, scores["fvb_score"], abs_tol=.000051)
            or not math.isclose(public, scores["public_score"], abs_tol=.000051)):
        raise ValueError(f"Inconsistent benchmark score in {path.name}")
    return {
        "id": row["run_id"], "track": track, "date": row["submitted_on"],
        "agent": agent["foundation_model"], "harness": agent["harness"],
        "score": scores["fvb_score"], "ins7": ins7, "ins8": ins8, "public": scores["public_score"],
        "ijbb": ijbb, "ijbc": ijbc, "hours": used, "wall": budget["wall_clock_hours"],
        "gflops": model["profiled_inference_gflops"], "params": model["params_millions"],
        "jobs": budget["experiments_launched"], "receipt": verification["receipt_sha256"],
        "links": {k: v for k, v in row.get("links", {}).items()
                  if k in ("paper_url", "trajectory_url", "code_snapshot_url")
                  and isinstance(v, str) and v.startswith("https://")},
    }


def benchmark_data(root: Path) -> dict:
    items = []
    for path in sorted(root.rglob("vault_eval/leaderboard_entry.json")):
        entry = audited_entry(path)
        if entry is not None:
            items.append(entry)
    if len({r["id"] for r in items}) != len(items):
        raise ValueError("Duplicate benchmark run")
    items.sort(key=lambda r: (-r["score"], -r["ins7"], r["gflops"], r["hours"], r["id"]))
    return {"tracks": {t: [r for r in items if r["track"] == t] for t in TRACKS}}


def build_portal_data() -> None:
    research, benchmark = research_data(), benchmark_data(RUNS_DIR)
    files = {}
    for name, payload in [("experiments", research), ("benchmark", benchmark)]:
        content = json.dumps(payload, ensure_ascii=False, indent=2, allow_nan=False)
        sanitize_check(content)
        files[f"{name}.js"] = f"window.FVB_{name.upper()} = {content};\n"
    WEB_DATA_DIR.mkdir(exist_ok=True)
    for name, text in files.items():
        (WEB_DATA_DIR / name).write_text(text, encoding="utf-8")
    print(f"{len(research['archive'])} archived, {len(research['summaries'])} summaries",
          {k: len(v) for k, v in benchmark["tracks"].items()})


if __name__ == "__main__":
    build_portal_data()
