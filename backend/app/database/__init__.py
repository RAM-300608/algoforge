from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import sessionmaker
import os

url = os.getenv("DATABASE_URL", "sqlite:///algoforge.db")  # SQLite locally, Postgres in production

if url.startswith("postgresql://"):
    url = url.replace("postgresql://", "postgresql+psycopg://", 1)

engine = create_engine(url, pool_pre_ping=True)

Session = sessionmaker(engine, expire_on_commit=False)

class Base(DeclarativeBase):
    pass
