from sqlalchemy import select
from app.database import Session
from app.models import BenchmarkRun, Metric
from app.core.security import current_user
from app.models import User
from app.schemas import Bench
from app.services.benchmarks import ALGORITHMS
from app.services.benchmarks import SIZES
from app.services.benchmarks import measure
from app.services.benchmarks import too_slow
from fastapi import Depends
from fastapi import HTTPException
import threading
from fastapi import APIRouter

router = APIRouter()

bench_lock = threading.Lock()  # one at a time: keeps timings fair and tracemalloc accurate

@router.post("/benchmark")
def benchmark(body: Bench, user: User = Depends(current_user)):
    if any(a not in ALGORITHMS for a in body.algorithms):
        raise HTTPException(422, "Unknown algorithm.")
    if not bench_lock.acquire(blocking=False):
        raise HTTPException(429, "Another benchmark is running. Try again shortly.")
    try:
        rows = [measure(a, n, body.pattern, body.runs) for n in SIZES for a in body.algorithms
                if not too_slow(a, n, body.pattern)]
        with Session() as db:
            run = BenchmarkRun(user_id=user.id, pattern=body.pattern, runs=body.runs)
            db.add(run)
            db.flush()  # gives the run its id
            db.add_all(Metric(run_id=run.id, **row) for row in rows)
            db.commit()
        return rows
    finally:
        bench_lock.release()

FIELDS = ("algorithm", "n", "ms", "memory_kb", "comparisons", "swaps", "writes", "iterations")

@router.get("/benchmark/history")
def history(user: User = Depends(current_user)):
    with Session() as db:
        runs = db.scalars(select(BenchmarkRun).where(BenchmarkRun.user_id == user.id)
                          .order_by(BenchmarkRun.id.desc()).limit(10)).all()
        return [{"id": r.id, "pattern": r.pattern, "runs": r.runs, "at": r.at.isoformat(),
                 "rows": [{f: getattr(m, f) for f in FIELDS}
                          for m in db.scalars(select(Metric).where(Metric.run_id == r.id).order_by(Metric.id))]}
                for r in runs]
