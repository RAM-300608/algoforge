from app.database import Session
from app.models import User
from fastapi import Depends
from fastapi import HTTPException
from fastapi.security import HTTPBearer
import hashlib
import hmac
import jwt
import os
import secrets
import time

SECRET = os.getenv("SECRET_KEY") or secrets.token_hex(32)

bearer = HTTPBearer()

attempts: dict[str, list[float]] = {}

def hash_password(password: str, salt: str | None = None) -> str:
    salt = salt or secrets.token_hex(16)
    digest = hashlib.scrypt(password.encode(), salt=bytes.fromhex(salt), n=2**14, r=8, p=1)
    return f"{salt}:{digest.hex()}"

def token_for(user: User) -> dict:
    token = jwt.encode({"sub": str(user.id), "pv": user.password[:16], "exp": int(time.time()) + 86400}, SECRET, algorithm="HS256")
    return {"token": token, "name": user.name}

def current_user(auth=Depends(bearer)) -> User:
    try:
        claims = jwt.decode(auth.credentials, SECRET, algorithms=["HS256"])
        user_id = int(claims["sub"])
    except (jwt.InvalidTokenError, KeyError, ValueError):
        raise HTTPException(401, "Please log in again.")
    with Session() as db:
        user = db.get(User, user_id)
    if not user or claims.get("pv") != user.password[:16]:  # password changed since login
        raise HTTPException(401, "Please log in again.")
    return user

def admin_only(user: User = Depends(current_user)) -> User:
    if user.role != "admin":
        raise HTTPException(403, "Admins only.")
    return user

def check_password(user: User | None, password: str, key: str, status: int, message: str):
    """Verifies a password and allows five wrong tries per five minutes."""
    now = time.time()
    recent = [t for t in attempts.get(key, []) if now - t < 300]
    if len(recent) >= 5:
        raise HTTPException(429, "Too many tries. Wait a few minutes.")
    if not user or not hmac.compare_digest(user.password, hash_password(password, user.password.split(":")[0])):
        attempts[key] = recent + [now]
        raise HTTPException(status, message)
    attempts.pop(key, None)
