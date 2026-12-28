"""Verify the public boundary between historical studies and official agent runs."""
import hashlib
import json
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "web"))
import build_portal_data as portal


def make_run(root, name="example", track="strict", used=150, gflops=24):
    limit, status = portal.TRACKS[track]
    directory = root / name / "vault_eval"
    directory.mkdir(parents=True)
    receipt = b'{"overall_passed":true}'
    (directory / "verification_receipt.json").write_bytes(receipt)
    bill = dict(track=track, run_id=name, consumed_ref_h100_gpu_hours=used,
                allocated_ref_h100_gpu_hours=limit)
    audit = dict(passed=True, verified_gateway_jobs=["job"], contamination_audit=status, budget=bill)
    (directory.parent / "audit_receipt.json").write_text(json.dumps(audit))
    row = dict(
        entry_kind="autonomous_agent_run", run_id=name, track=track, submitted_on="2026-12-27",
        verification=dict(status="verified", all_7_gates_passed=True, contamination_audit=status,
                          receipt_sha256=hashlib.sha256(receipt).hexdigest()),
        budget=dict(**bill, experiments_launched=1, wall_clock_hours=23),
        model=dict(eval_embed_dim=512, profiled_inference_gflops=gflops, params_millions=120, kd_used=False),
        agent=dict(foundation_model="Example", harness="Test", scaffold_notes="unpublished notes"),
        scores=dict(fvb_score=94, public_score=90, ins2=dict(tar_1e7=98,tar_1e8=90),
                    public=dict(ijbb_tar_1e5=90)), links=dict(code_snapshot_url="file:///private"),
    )
    path = directory / "leaderboard_entry.json"
    path.write_text(json.dumps(row))
    return path, row


def test_track_isolation_and_ties(tmp_path):
    make_run(tmp_path, "wide", "open", 380, 55)
    make_run(tmp_path, "a", used=125)
    make_run(tmp_path, "b", used=110)
    make_run(tmp_path, "c", gflops=23)
    tracks = portal.benchmark_data(tmp_path)["tracks"]
    assert [r["id"] for r in tracks["strict"]] == ["c", "b", "a"]
    assert [r["id"] for r in tracks["open"]] == ["wide"]
    assert "unpublished" not in str(tracks) and "file://" not in str(tracks)


@pytest.mark.parametrize("case", ["reference", "excess", "unmetered", "custom", "missing", "digest", "gates",
                                  "audit", "allocation", "wrong_id", "compute", "wall"])
def test_ineligible_submissions(tmp_path, case):
    path, row = make_run(tmp_path, used={"excess":193, "unmetered":0}.get(case, 150))
    if case == "reference":
        row["entry_kind"] = "historical_reference_anchor"
    elif case == "custom":
        row["budget"]["allocated_ref_h100_gpu_hours"] = 300
    elif case == "missing":
        path.with_name("verification_receipt.json").unlink()
    elif case == "digest":
        row["verification"]["receipt_sha256"] = "0"*64
    elif case == "gates":
        row["verification"]["all_7_gates_passed"] = False
    elif case == "audit":
        audit = path.parent.parent / "audit_receipt.json"
        audit.write_text('{"passed":false}')
    elif case == "allocation":
        row["budget"]["consumed_ref_h100_gpu_hours"] = 28
    elif case == "wrong_id":
        row["run_id"] = "other"
    elif case == "wall":
        row["budget"]["wall_clock_hours"] = 25
    elif case == "compute":
        row["model"]["profiled_inference_gflops"] = 30
    path.write_text(json.dumps(row))
    assert portal.benchmark_data(tmp_path)["tracks"] == {"strict": [], "open": []}


def test_scoring_and_public_boundary(tmp_path):
    path, row = make_run(tmp_path)
    row["scores"]["fvb_score"] = 100
    path.write_text(json.dumps(row))
    with pytest.raises(ValueError, match="Inconsistent benchmark score"):
        portal.audited_entry(path)
    data = portal.research_data()
    assert all(set(r) == {"id","date",*portal.METRICS} for r in data["summaries"])
    archive = {r["id"]:r for r in data["archive"]}
    assert archive["W03_HEAD1024_SVD512"]["ijbb_1e5"] is None
    assert not ({"budget","track","agent","fvb_score"} & set(archive["E000"]))
    file = tmp_path / "new.csv"
    file.write_text("id,date," + ",".join(portal.METRICS) + ",private_notes\n")
    with pytest.raises(ValueError, match="aggregate"):
        portal.read_summaries(file)
