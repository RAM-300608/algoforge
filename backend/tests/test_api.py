import os, tempfile
# Set TEST_DATABASE_URL to run against an empty PostgreSQL database instead
os.environ["DATABASE_URL"] = os.getenv("TEST_DATABASE_URL") or f"sqlite:///{tempfile.mkdtemp()}/test.db"
from fastapi.testclient import TestClient
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from alembic import command
from alembic.config import Config
command.upgrade(Config(str(Path(__file__).resolve().parent.parent / "alembic.ini")), "head")
from app.main import app

c = TestClient(app)
new = {"email": "a@b.com", "password": "longenough", "name": "Asha"}
r = c.post("/auth/register", json=new)
assert r.status_code == 201
h = {"Authorization": f"Bearer {r.json()['token']}"}
assert c.post("/auth/register", json=new).status_code == 409
assert c.post("/auth/login", json=new).status_code == 200
assert c.post("/auth/login", json={**new, "password": "wrongpass1"}).status_code == 401
assert c.post("/activity", headers=h, json={"kind": "run", "algorithm": "bubble", "text": "Watched"}).status_code == 201
assert len(c.get("/activity", headers=h).json()) == 1
assert c.get("/admin/overview", headers=h).status_code == 403
assert c.get("/activity").status_code in (401, 403)
assert c.post("/me", headers=h, json={"name": "Asha R"}).json()["name"] == "Asha R"
assert c.post("/me/password", headers=h, json={"current": "nope", "new": "another-pass"}).status_code == 400
r = c.post("/me/password", headers=h, json={"current": "longenough", "new": "another-pass"})
assert r.status_code == 200
assert c.get("/me", headers=h).status_code == 401  # old token no longer works
h = {"Authorization": f"Bearer {r.json()['token']}"}
from app.database import Session
from app.models import User
with Session() as db:
    db.get(User, 1).role = "admin"
    db.commit()
assert len(c.get("/admin/overview", headers=h).json()["users"]) == 1
assert c.post("/admin/users/1/role", headers=h, json={"role": "student"}).status_code == 400
from app.services.benchmarks import ALGORITHMS, Counter, make_data
for name, run in ALGORITHMS.items():
    for pattern in ("random", "duplicates", "reversed"):
        for n in (0, 1, 2, 37):
            data = make_data(n, pattern)
            if name in ("linear", "binary", "jump", "interpolation"):
                data.sort()
                target = data[n // 2] if n else 1
                found = run(data, target, Counter())
                assert (data[found] == target) if n else found == -1, (name, n)
            else:
                copy = data[:]
                run(copy, 0, Counter())
                assert copy == sorted(data), (name, n)
rows = c.post("/benchmark", headers=h, json={"algorithms": ["merge", "bubble"], "runs": 1}).json()
assert len(rows) == 8 and all(r["memory_kb"] >= 0 and r["comparisons"] > 0 for r in rows)
assert c.post("/benchmark", headers=h, json={"algorithms": ["nope"]}).status_code == 422
q = {"topic": "Trees", "question": "Root?", "options": ["Yes", "No"], "answer": 0, "why": ""}
made = c.post("/admin/content/questions", headers=h, json=q)
assert made.status_code == 201
url = f"/admin/content/questions/{made.json()['id']}"
assert c.post(url, headers=h, json={**q, "answer": 5}).status_code == 422
assert c.post(url, headers=h, json={**q, "question": "Leaf?"}).status_code == 200
assert c.get("/content/questions").json()[0]["question"] == "Leaf?"
assert c.post("/admin/content/questions", json=q).status_code in (401, 403)
assert c.post(url + "/delete", headers=h, json={}).status_code == 200
assert c.get("/content/questions").json() == []
assert c.post("/submissions", headers=h, json={"problem": "sum", "verdict": "Accepted"}).status_code == 201
assert c.post("/quiz-attempts", headers=h, json={"topic": "Trees", "score": 3, "total": 2}).status_code == 422
assert c.post("/quiz-attempts", headers=h, json={"topic": "Trees", "score": 2, "total": 2}).status_code == 201
p = c.get("/progress", headers=h).json()
assert p["solved"] == 1 and p["quizzes"][0]["score"] == 2
from app.services import sandbox
problem = {"title": "Double", "level": "Easy", "text": "Double it.", "params": "n",
           "tests": [{"args": [1], "expected": 2}, {"args": [7], "expected": 14, "hidden": True}]}
pid = c.post("/admin/content/problems", headers=h, json=problem).json()["id"]
assert len(c.get("/content/problems").json()[0]["tests"]) == 1
assert len(c.get("/admin/content/problems", headers=h).json()[0]["tests"]) == 2
body = {"problem": pid, "language": "python", "code": "def solve(n): return 2"}
os.environ.pop("JUDGE0_URL", None)
assert c.post("/judge", headers=h, json=body).status_code == 503
sandbox.execute = lambda *a: {"verdict": "Finished", "output": "@@2", "error": "secret"}  # stand-in for Judge0
r = c.post("/judge", headers=h, json=body).json()
assert r == {"verdict": "Wrong answer", "passed": 1, "total": 2, "output": "A hidden test did not pass."}
only_hidden = {**problem, "tests": [{"args": [1], "expected": 2, "hidden": True}]}
assert c.post("/admin/content/problems", headers=h, json=only_hidden).status_code == 422
assert c.post("/submissions", headers=h, json={"problem": "db-1", "verdict": "Accepted"}).status_code == 422
log_rows = c.get("/admin/submissions", headers=h).json()
assert log_rows[0]["judged_by"] == "server" and log_rows[-1]["judged_by"] == "browser"
assert c.get("/admin/submissions").status_code in (401, 403)
# Security checks
import jwt, time
student = c.post("/auth/register", json={"email": "s@b.com", "password": "longenough", "name": "S"}).json()["token"]
sh = {"Authorization": f"Bearer {student}"}
entry = {"name": "Shell sort", "kind": "Sorting", "about": "Gap insertion sort.", "code": "for gap...", "best": "n log n",
         "average": "depends on gaps", "worst": "n²", "space": "1", "use": "Medium lists."}
assert c.post("/admin/content/algorithms", headers=sh, json=entry).status_code == 403
assert c.post("/admin/content/algorithms", headers=h, json={**entry, "link": "https://evil.example"}).status_code == 422
assert c.post("/admin/content/algorithms", headers=h, json=entry).status_code == 201
assert c.get("/content/algorithms").json()[0]["name"] == "Shell sort"
for forged in (jwt.encode({"sub": "1", "exp": time.time() + 60}, "x" * 32, algorithm="HS256"),
               jwt.encode({"sub": "1"}, None, algorithm="none"), "not-a-token"):
    assert c.get("/me", headers={"Authorization": f"Bearer {forged}"}).status_code == 401
assert c.post("/auth/login", json={"email": "' OR 1=1 --@x.com", "password": "whatever1"}).status_code in (401, 422)
codes = [c.post("/auth/login", json={"email": "s@b.com", "password": "wrong-pass"}).status_code for _ in range(6)]
assert codes[-1] == 429
assert c.post("/run", headers=sh, json={"language": "python", "code": "x" * 20001}).status_code == 422
assert c.get("/me", headers=sh).headers["x-content-type-options"] == "nosniff"
saved = c.get("/benchmark/history", headers=h).json()
assert len(saved) == 1 and len(saved[0]["rows"]) == 8 and saved[0]["runs"] == 1
assert c.get("/benchmark/history", headers=sh).json() == []  # other users see nothing
aid = c.get("/content/algorithms").json()[0]["id"]
assert c.post(f"/admin/content/algorithms/{aid}", headers=h, json={**entry, "about": "Edited."}).status_code == 200
assert c.get(f"/admin/algorithms/{aid}/versions", headers=h).json()[0]["about"] == entry["about"]
assert c.post(f"/admin/content/algorithms/{aid}/delete", headers=h, json={}).status_code == 200
changed = {**problem, "tests": [{"args": [3], "expected": 6}]}
assert c.post(f"/admin/content/problems/{pid}", headers=h, json=changed).status_code == 200
assert c.get("/content/problems").json()[0]["tests"] == [{"args": [3], "expected": 6, "hidden": False}]
assert c.post(f"/admin/content/problems/{pid}/delete", headers=h, json={}).status_code == 200
print("All API tests passed")
