from app.core.security import current_user
from app.database import Session
from app.models import Activity
from app.models import QuizAttempt
from app.models import Submission
from app.models import User
from app.schemas import AttemptIn
from app.schemas import Event
from app.schemas import SubmissionIn
from fastapi import Depends
from fastapi import HTTPException
from sqlalchemy import select
from fastapi import APIRouter

router = APIRouter()

@router.post("/activity", status_code=201)
def add_activity(body: Event, user: User = Depends(current_user)):
    with Session() as db:
        db.add(Activity(user_id=user.id, **body.model_dump()))
        db.commit()
    return {"saved": True}

@router.get("/activity")
def list_activity(user: User = Depends(current_user)):
    with Session() as db:
        rows = db.scalars(select(Activity).where(Activity.user_id == user.id).order_by(Activity.id.desc()).limit(50))
        return [{"id": r.id, "text": r.text, "at": r.at.isoformat()} for r in rows]

@router.post("/submissions", status_code=201)
def add_submission(body: SubmissionIn, user: User = Depends(current_user)):
    with Session() as db:
        db.add(Submission(user_id=user.id, **body.model_dump()))
        db.commit()
    return {"saved": True}

@router.post("/quiz-attempts", status_code=201)
def add_attempt(body: AttemptIn, user: User = Depends(current_user)):
    if body.score > body.total:
        raise HTTPException(422, "Score can’t be higher than the total.")
    with Session() as db:
        db.add(QuizAttempt(user_id=user.id, **body.model_dump()))
        db.commit()
    return {"saved": True}

@router.get("/progress")
def progress(user: User = Depends(current_user)):
    with Session() as db:
        subs = db.scalars(select(Submission).where(Submission.user_id == user.id)).all()
        quizzes = db.scalars(select(QuizAttempt).where(QuizAttempt.user_id == user.id).order_by(QuizAttempt.id.desc())).all()
    return {"solved": len({s.problem for s in subs if s.verdict == "Accepted"}),
            "submissions": len(subs), "accepted": sum(s.verdict == "Accepted" for s in subs),
            "quizzes": [{"topic": q.topic, "score": q.score, "total": q.total} for q in quizzes[:10]]}
