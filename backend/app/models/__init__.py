from app.database import Base
from datetime import datetime
from datetime import timezone
from sqlalchemy import DateTime
from sqlalchemy import ForeignKey
from sqlalchemy import JSON
from sqlalchemy import String
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column, relationship

class User(Base):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(String(254), unique=True)
    name: Mapped[str] = mapped_column(String(80))
    password: Mapped[str] = mapped_column(String(200))
    role: Mapped[str] = mapped_column(String(10), ForeignKey("roles.name", name="fk_users_role"), default="student")

class Activity(Base):
    __tablename__ = "user_activity"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    kind: Mapped[str] = mapped_column(String(10))
    algorithm: Mapped[str] = mapped_column(String(40))
    text: Mapped[str] = mapped_column(String(200))
    at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

class Problem(Base):
    __tablename__ = "practice_problems"
    id: Mapped[int] = mapped_column(primary_key=True)
    data: Mapped[dict] = mapped_column(JSON)
    cases: Mapped[list["TestCase"]] = relationship(order_by="TestCase.position", cascade="all, delete-orphan", lazy="selectin")

    @property
    def tests(self) -> list[dict]:
        return [{"args": c.args, "expected": c.expected, "hidden": c.hidden} for c in self.cases]

class TestCase(Base):
    __tablename__ = "test_cases"
    id: Mapped[int] = mapped_column(primary_key=True)
    problem_id: Mapped[int] = mapped_column(ForeignKey("practice_problems.id"), index=True)
    position: Mapped[int]
    args: Mapped[list] = mapped_column(JSON)
    expected: Mapped[object] = mapped_column(JSON)
    hidden: Mapped[bool]

class Question(Base):
    __tablename__ = "quiz_questions"
    id: Mapped[int] = mapped_column(primary_key=True)
    data: Mapped[dict] = mapped_column(JSON)

class Submission(Base):
    __tablename__ = "submissions"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    problem: Mapped[str] = mapped_column(String(40))
    verdict: Mapped[str] = mapped_column(String(30))
    at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

class QuizAttempt(Base):
    __tablename__ = "quiz_attempts"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    topic: Mapped[str] = mapped_column(String(40))
    score: Mapped[int]
    total: Mapped[int]
    at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

class Algorithm(Base):
    __tablename__ = "algorithms"
    id: Mapped[int] = mapped_column(primary_key=True)
    data: Mapped[dict] = mapped_column(JSON)
    category: Mapped[str] = mapped_column(String(40), ForeignKey("algorithm_categories.name", name="fk_algorithms_category"), index=True)
    versions: Mapped[list["AlgorithmVersion"]] = relationship(order_by="AlgorithmVersion.id", cascade="all, delete-orphan")

class AlgorithmVersion(Base):
    __tablename__ = "algorithm_versions"
    id: Mapped[int] = mapped_column(primary_key=True)
    algorithm_id: Mapped[int] = mapped_column(ForeignKey("algorithms.id"), index=True)
    data: Mapped[dict] = mapped_column(JSON)
    at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

class Role(Base):
    __tablename__ = "roles"
    name: Mapped[str] = mapped_column(String(10), primary_key=True)

class Category(Base):
    __tablename__ = "algorithm_categories"
    name: Mapped[str] = mapped_column(String(40), primary_key=True)

class BenchmarkRun(Base):
    __tablename__ = "benchmark_results"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    pattern: Mapped[str] = mapped_column(String(20))
    runs: Mapped[int]
    at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

class Metric(Base):
    __tablename__ = "execution_metrics"
    id: Mapped[int] = mapped_column(primary_key=True)
    run_id: Mapped[int] = mapped_column(ForeignKey("benchmark_results.id"), index=True)
    algorithm: Mapped[str] = mapped_column(String(40))
    n: Mapped[int]
    ms: Mapped[float]
    memory_kb: Mapped[float]
    comparisons: Mapped[int]
    swaps: Mapped[int]
    writes: Mapped[int]
    iterations: Mapped[int]
