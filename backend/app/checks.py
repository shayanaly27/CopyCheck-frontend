import json
import subprocess
import sys
import tempfile
import time
from pathlib import Path

from sqlalchemy import select

from app.config import settings
from app.database import SessionLocal
from app.models import CheckRun, SimilarityPair, Submission, utcnow

BACKEND_ROOT = Path(__file__).resolve().parents[1]


def run_check(run_id: str) -> None:
    """Run an already-queued check. Called by FastAPI BackgroundTasks."""
    with SessionLocal() as db:
        run = db.get(CheckRun, run_id)
        if run is None or run.status != "queued":
            return
        run.status = "running"
        db.commit()
        assignment_id = run.assignment_id
        process_count = run.process_count
        threshold = run.threshold

    started = time.perf_counter()
    try:
        with SessionLocal() as db:
            submissions = db.scalars(
                select(Submission).where(Submission.assignment_id == assignment_id).order_by(Submission.id)
            ).all()
            documents = {submission.id: submission.extracted_text for submission in submissions}

        if len(documents) < 2:
            result = {"pairs": [], "pair_count": 0}
        else:
            with tempfile.TemporaryDirectory(dir=settings.upload_dir, prefix="check-") as workdir:
                manifest_path = Path(workdir) / "manifest.json"
                manifest_path.write_text(json.dumps({"documents": documents}), encoding="utf-8")
                command = [settings.mpiexec, "-n", str(process_count), sys.executable, "-m", "app.mpi_worker", str(manifest_path)]
                completed = subprocess.run(
                    command,
                    cwd=BACKEND_ROOT,
                    capture_output=True,
                    text=True,
                    timeout=900,
                    check=False,
                )
                if completed.returncode != 0:
                    detail = completed.stderr[-3000:] or completed.stdout[-3000:]
                    raise RuntimeError(f"MPI process exited with status {completed.returncode}: {detail}")
                result = json.loads(completed.stdout.strip().splitlines()[-1])

        elapsed = round(time.perf_counter() - started, 3)
        with SessionLocal() as db:
            run = db.get(CheckRun, run_id)
            if run is None:
                return
            for pair in result["pairs"]:
                db.add(
                    SimilarityPair(
                        run_id=run_id,
                        submission_a_id=pair["submission_a_id"],
                        submission_b_id=pair["submission_b_id"],
                        score=pair["score"],
                        flagged=pair["score"] >= threshold,
                    )
                )
            run.status = "completed"
            run.pair_count = result["pair_count"]
            run.runtime_seconds = elapsed
            run.completed_at = utcnow()
            db.commit()
    except Exception as exc:
        with SessionLocal() as db:
            run = db.get(CheckRun, run_id)
            if run is not None:
                run.status = "failed"
                run.error_message = str(exc)[:4000]
                run.runtime_seconds = round(time.perf_counter() - started, 3)
                run.completed_at = utcnow()
                db.commit()

