import sys
from sqlalchemy import select
from app.database import Session
from app.models import User

with Session() as db:
    user = db.scalar(select(User).where(User.email == sys.argv[1].lower()))
    if not user:
        sys.exit("No user with that email.")
    user.role = "admin"
    db.commit()
    print("Done.")
