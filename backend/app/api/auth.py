from app.core.security import check_password
from app.core.security import hash_password
from app.core.security import token_for
from app.database import Session
from app.models import User
from app.schemas import Login
from app.schemas import Register
from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from fastapi import APIRouter

router = APIRouter()

@router.post("/auth/register", status_code=201)
def register(body: Register):
    with Session() as db:
        user = User(email=body.email.lower(), name=body.name, password=hash_password(body.password))
        db.add(user)
        try:
            db.commit()
        except IntegrityError:
            raise HTTPException(409, "That email is already registered.")
    return token_for(user)

@router.post("/auth/login")
def login(body: Login):
    email = body.email.lower()
    with Session() as db:
        user = db.scalar(select(User).where(User.email == email))
    check_password(user, body.password, email, 401, "Email or password is incorrect.")
    return token_for(user)
