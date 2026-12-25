#!/usr/bin/env python3
"""
Automated integrity, monotonicity, and zero-leakage sanitization validator
for FaceViTBench/ledger/ledger.json and summary.md.
"""

from __future__ import annotations

import json
import pathlib
import re
import sys

LEDGER_DIR = pathlib.Path(__file__).resolve().parent
LEDGER_PATH = LEDGER_DIR / "ledger.json"
SUMMARY_PATH = LEDGER_DIR / "summary.md"

FORBIDDEN_PATTERNS = [
    (r"\b172\.16\.\d+\.\d+\b", "private IP 172.16.x.x"),
    (r"\b10\.9\.\d+\.\d+\b", "private IP 10.9.x.x"),
    (r"\byonglezhao\b", "personal username"),
    (r"/face/facedata", "internal server path /face/facedata"),
    (r"/zcspace/", "internal server path /zcspace"),
    (r"/mnt/cosdisk", "internal server path /mnt/cosdisk"),
    (r"\bb128\b|\bb84\b", "internal host alias b128/b84"),
    (r"\bl21\b|l21_|_l21", "internal host alias l21"),
    (r"\bnjv4\b|\bxj100w\b", "internal dataset codename"),
    (r"instance-[a-z0-9]+", "internal cloud instance id"),
]

VALID_VERDICTS = {
    "baseline", "promoted", "record", "neutral", "negative",
    "rejected_invalid", "provisional_leakage", "stopped_early",
}


def validate() -> int:
    errors: list[str] = []
    warnings: list[str] = []

    ledger_text = LEDGER_PATH.read_text()
    summary_text = SUMMARY_PATH.read_text()
    ledger = json.loads(ledger_text)

    # 1. Zero-leakage sanitization scan on BOTH ledger.json and summary.md
    for fname, txt in [("ledger.json", ledger_text), ("summary.md", summary_text)]:
        for pat, desc in FORBIDDEN_PATTERNS:
            # Exclude explicit documentation of removed terms in sanitization_policy
            hits = list(re.finditer(pat, txt, flags=re.IGNORECASE))
            for m in hits:
                snippet = txt[max(0, m.start() - 35):min(len(txt), m.end() + 35)].replace("\n", " ")
                # Allow legacy_id/source_ref? No! Even source_ref should be clean!
                errors.append(f"[SANITIZATION] {fname} matched {desc}: ...{snippet}...")

    # 2. Structural & referential integrity
    exps = ledger.get("experiments", [])
    ids = [e["id"] for e in exps]
    if len(ids) != len(set(ids)):
        dups = [x for x in ids if ids.count(x) > 1]
        errors.append(f"[UNIQUE] Duplicate experiment IDs: {sorted(set(dups))}")
    id_set = set(ids)
    campaign_ids = {c["id"] for c in ledger.get("campaigns", [])}

    for e in exps:
        eid = e["id"]
        if e["campaign"] not in campaign_ids:
            errors.append(f"[CAMPAIGN] {eid} references unknown campaign {e['campaign']}")
        pid = e.get("parent_id")
        if pid is not None and pid not in id_set:
            errors.append(f"[PARENT] {eid} references unknown parent_id {pid}")
        if e["verdict"]["status"] not in VALID_VERDICTS:
            errors.append(f"[VERDICT] {eid} invalid status {e['verdict']['status']}")

        # 3. Metric bounds & TAR monotonicity across FARs
        for bench, keys in [
            ("ins2", ["tar_1e8", "tar_1e7", "tar_1e6", "tar_1e5", "tar_1e4", "tar_1e3", "tar_1e2"]),
            ("ijbb", ["tar_1e6", "tar_1e5", "tar_1e4", "tar_1e3", "tar_1e2"]),
        ]:
            m = e["metrics"][bench]
            prev_k, prev_v = None, None
            for k in keys:
                v = m.get(k)
                if v is None:
                    continue
                if not (0.0 <= v <= 100.0):
                    errors.append(f"[BOUNDS] {eid}.{bench}.{k} out of range: {v}")
                if prev_v is not None and v + 1e-4 < prev_v:
                    errors.append(f"[MONOTONIC] {eid}.{bench}: {k}={v} < {prev_k}={prev_v}")
                prev_k, prev_v = k, v

    # 4. Cross-reference evidence_ids in scientific_laws & closed_axes & champions
    for c in ledger["campaigns"]:
        for cid in c["champion_ids"]:
            if cid not in id_set:
                errors.append(f"[CHAMPION] Campaign {c['id']} references unknown ID {cid}")
    for law in ledger["scientific_laws"]:
        for ev in law["evidence_ids"]:
            if ev not in id_set:
                errors.append(f"[LAW] {law['id']} references unknown ID {ev}")
    for ax in ledger["closed_axes"]:
        for ev in ax["evidence_ids"]:
            if ev not in id_set:
                errors.append(f"[CLOSED_AXIS] {ax['axis']} references unknown ID {ev}")

    # 5. Summary stats
    receipt_cnt = sum(1 for e in exps if e["provenance"]["source_kind"] == "receipt_json")
    curated_cnt = len(exps) - receipt_cnt
    print(f"Validated {len(exps)} experiments ({receipt_cnt} receipt_json, {curated_cnt} curated_ledger)")
    print(f"Campaigns: {len(campaign_ids)} | Scientific laws: {len(ledger['scientific_laws'])} | Closed axes: {len(ledger['closed_axes'])}")

    if warnings:
        print(f"Warnings ({len(warnings)}):")
        for w in warnings:
            print(" ", w)
    if errors:
        print(f"FAILED with {len(errors)} error(s):")
        for err in errors:
            print(" ", err)
        return 1

    print("ALL CHECKS PASSED (schema, bounds, monotonicity, referential integrity, zero-leakage sanitization).")
    return 0


if __name__ == "__main__":
    sys.exit(validate())
