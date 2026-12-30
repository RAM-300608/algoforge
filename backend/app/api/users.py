from app.core.security import check_password
from app.core.security import current_user
from app.core.security import hash_password
from app.core.security import token_for
from app.database import Session
from app.models import User
from app.schemas import PasswordChange
from app.schemas import Profile
from fastapi import Depends
from fastapi import APIRouter

router = APIRouter()

def profile(user: User) -> dict:
    return {"id": user.id, "name": user.name, "email": user.email, "role": user.role}

@router.get("/me")
def me(user: User = Depends(current_user)):
    return profile(user)

@router.post("/me")
def update_me(body: Profile, user: User = Depends(current_user)):
    with Session() as db:
        row = db.get(User, user.id)
        row.name = body.name
        db.commit()
    return profile(row)

@router.post("/me/password")
def change_password(body: PasswordChange, user: User = Depends(current_user)):
    check_password(user, body.current, user.email, 400, "Your current password is incorrect.")
    with Session() as db:
        row = db.get(User, user.id)
        row.password = hash_password(body.new)
        db.commit()
    return token_for(row)
