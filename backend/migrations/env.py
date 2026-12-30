from alembic import context
from app.database import Base, engine
import app.models  # registers every table on Base

with engine.connect() as connection:
    context.configure(connection=connection, target_metadata=Base.metadata)
    with context.begin_transaction():
        context.run_migrations()
