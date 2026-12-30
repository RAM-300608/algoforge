from app.models import AlgorithmVersion, TestCase
from app.models import Algorithm
from app.schemas import AlgorithmIn
from app.models import Problem
from app.models import Question
from app.schemas import ProblemIn
from app.schemas import QuestionIn
from fastapi import HTTPException
from pydantic import ValidationError

CONTENT = {"algorithms": (Algorithm, AlgorithmIn), "problems": (Problem, ProblemIn), "questions": (Question, QuestionIn)}

def content_type(kind: str):
    if kind not in CONTENT:
        raise HTTPException(404, "Unknown content type.")
    return CONTENT[kind]

def validated(schema, body: dict) -> dict:
    try:
        return schema.model_validate(body).model_dump()
    except ValidationError as e:
        first = e.errors()[0]
        raise HTTPException(422, f"{'.'.join(map(str, first['loc'])) or 'item'}: {first['msg']}")

def serialize(row) -> dict:
    extra = {"tests": row.tests} if isinstance(row, Problem) else {}
    return {**row.data, **extra, "id": row.id}

def assign(row, data: dict) -> None:
    """Copies validated data onto a row and its related tables."""
    if isinstance(row, Problem):
        row.cases = [TestCase(position=i, **test) for i, test in enumerate(data.pop("tests"))]
    if isinstance(row, Algorithm):
        if row.data and row.data != data:
            row.versions.append(AlgorithmVersion(data=row.data))  # keep the old text
        row.category = data["kind"]
    row.data = data
