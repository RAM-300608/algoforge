"""roles, categories, algorithm versions and test cases (keeps existing data)"""
from alembic import op
import sqlalchemy as sa

revision, down_revision, branch_labels, depends_on = "0004", "0003", None, None

CATEGORIES = ["Sorting", "Searching", "Graphs", "Trees", "Greedy", "Dynamic programming", "Divide and conquer"]

def upgrade():
    roles = op.create_table("roles", sa.Column("name", sa.String(10), primary_key=True))
    op.bulk_insert(roles, [{"name": "student"}, {"name": "admin"}])
    categories = op.create_table("algorithm_categories", sa.Column("name", sa.String(40), primary_key=True))
    op.bulk_insert(categories, [{"name": n} for n in CATEGORIES])
    cases = op.create_table("test_cases",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("problem_id", sa.Integer, sa.ForeignKey("practice_problems.id"), nullable=False),
        sa.Column("position", sa.Integer, nullable=False),
        sa.Column("args", sa.JSON, nullable=False),
        sa.Column("expected", sa.JSON, nullable=False),
        sa.Column("hidden", sa.Boolean, nullable=False))
    op.create_index("ix_test_cases_problem_id", "test_cases", ["problem_id"])
    op.create_table("algorithm_versions",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("algorithm_id", sa.Integer, sa.ForeignKey("algorithms.id"), nullable=False),
        sa.Column("data", sa.JSON, nullable=False),
        sa.Column("at", sa.DateTime(timezone=True), nullable=False))
    op.create_index("ix_algorithm_versions_algorithm_id", "algorithm_versions", ["algorithm_id"])
    with op.batch_alter_table("users") as batch:
        batch.create_foreign_key("fk_users_role", "roles", ["role"], ["name"])
    op.add_column("algorithms", sa.Column("category", sa.String(40)))

    # Move data that already exists into the new places
    db = op.get_bind()
    table = lambda name: sa.table(name, sa.column("id", sa.Integer), sa.column("data", sa.JSON), sa.column("category", sa.String))
    algorithms, problems = table("algorithms"), table("practice_problems")
    for row in db.execute(sa.select(algorithms.c.id, algorithms.c.data)).all():
        db.execute(algorithms.update().where(algorithms.c.id == row.id).values(category=row.data["kind"]))
    for row in db.execute(sa.select(problems.c.id, problems.c.data)).all():
        data = dict(row.data)
        for position, test in enumerate(data.pop("tests", [])):
            db.execute(cases.insert().values(problem_id=row.id, position=position, args=test["args"],
                                             expected=test["expected"], hidden=test.get("hidden", False)))
        db.execute(problems.update().where(problems.c.id == row.id).values(data=data))

    with op.batch_alter_table("algorithms") as batch:
        batch.alter_column("category", existing_type=sa.String(40), nullable=False)
        batch.create_foreign_key("fk_algorithms_category", "algorithm_categories", ["category"], ["name"])
        batch.create_index("ix_algorithms_category", ["category"])

def downgrade():
    raise NotImplementedError("Restore a database backup to go back.")
