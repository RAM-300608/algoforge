"""Checks that upgrading an older database keeps its data."""
import os, sys, tempfile
from pathlib import Path

root = Path(__file__).resolve().parent.parent
os.environ["DATABASE_URL"] = os.getenv("TEST_DATABASE_URL") or f"sqlite:///{tempfile.mkdtemp()}/old.db"
sys.path.insert(0, str(root))

import sqlalchemy as sa
from alembic import command
from alembic.config import Config
from app.database import Session, engine
from app.models import Algorithm, Problem, User

config = Config(str(root / "alembic.ini"))
command.upgrade(config, "0003")
with engine.begin() as db:
    db.execute(sa.text("INSERT INTO users (email, name, password, role) VALUES ('old@x.com', 'Old', 'x:y', 'admin')"))
    db.execute(sa.text("""INSERT INTO algorithms (data) VALUES ('{"name": "Shell", "kind": "Sorting"}')"""))
    db.execute(sa.text("""INSERT INTO practice_problems (data) VALUES ('{"title": "T", "tests": [{"args": [1], "expected": false}]}')"""))
command.upgrade(config, "head")
command.check(config)  # the migrations must match the models
with Session() as db:
    assert db.scalar(sa.select(User)).role == "admin"
    assert db.scalar(sa.select(Algorithm)).category == "Sorting"
    problem = db.scalar(sa.select(Problem))
    assert problem.tests == [{"args": [1], "expected": False, "hidden": False}] and "tests" not in problem.data
print("Migration test passed")
