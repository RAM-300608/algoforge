import time
from typing import Literal
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from app.core.security import current_user
from app.database import Session
from app.models import Problem, Submission, User
from app.services import sandbox

router = APIRouter()
recent: dict[int, list[float]] = {}

def limit(user: User = Depends(current_user)) -> User:
    now = time.time()
    calls = [t for t in recent.get(user.id, []) if now - t < 60]
    if len(calls) >= 10:
        raise HTTPException(429, "That’s a lot of runs. Wait a minute.")
    recent[user.id] = calls + [now]
    return user

class RunIn(BaseModel):
    language: Literal["python", "javascript", "c"]
    code: str = Field(min_length=1, max_length=20000)
    stdin: str = Field("", max_length=10000)

class SubmitIn(BaseModel):
    problem: int
    language: Literal["python", "javascript"]
    code: str = Field(min_length=1, max_length=20000)

@router.post("/run")
def run(body: RunIn, _: User = Depends(limit)):
    return sandbox.execute(body.language, body.code, body.stdin)

@router.post("/judge")
def submit(body: SubmitIn, user: User = Depends(limit)):
    with Session() as db:
        problem = db.get(Problem, body.problem)
    if not problem:
        raise HTTPException(404, "Problem not found.")
    result = sandbox.judge(body.language, body.code, problem.tests)
    with Session() as db:
        db.add(Submission(user_id=user.id, problem=f"db-{body.problem}", verdict=result["verdict"]))
        db.commit()
    return result
