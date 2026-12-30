from app.models import Submission
from app.api.users import profile
from app.core.security import admin_only
from app.database import Session
from app.models import Activity
from app.models import User
from app.schemas import Role
from fastapi import Depends
from fastapi import HTTPException
from sqlalchemy import func
from sqlalchemy import select
from fastapi import APIRouter

router = APIRouter()

@router.get("/admin/overview")
def overview(_: User = Depends(admin_only)):
    with Session() as db:
        return {"actions": db.scalar(select(func.count(Activity.id))),
                "users": [profile(u) for u in db.scalars(select(User).order_by(User.id))]}

@router.post("/admin/users/{user_id}/role")
def set_role(user_id: int, body: Role, admin: User = Depends(admin_only)):
    if user_id == admin.id:
        raise HTTPException(400, "You can’t change your own role.")
    with Session() as db:
        row = db.get(User, user_id)
        if not row:
            raise HTTPException(404, "User not found.")
        row.role = body.role
        db.commit()
    return profile(row)

@router.get("/admin/submissions")
def submissions(_: User = Depends(admin_only)):
    with Session() as db:
        rows = db.execute(select(Submission, User.email).join(User, User.id == Submission.user_id)
                          .order_by(Submission.id.desc()).limit(50))
        return [{"id": s.id, "email": email, "problem": s.problem, "verdict": s.verdict,
                 "judged_by": "server" if s.problem.startswith("db-") else "browser", "at": s.at.isoformat()}
                for s, email in rows]
