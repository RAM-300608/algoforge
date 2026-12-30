from app.core.security import admin_only
from app.database import Session
from app.models import Algorithm, User
from app.services.content import content_type
from app.services.content import assign, serialize, validated
from fastapi import Depends
from fastapi import HTTPException
from sqlalchemy import select
from fastapi import APIRouter

router = APIRouter()

@router.get("/content/{kind}")
def list_content(kind: str):
    model, _ = content_type(kind)
    with Session() as db:
        rows = [serialize(row) for row in db.scalars(select(model).order_by(model.id))]
    for row in rows:  # hidden tests never leave the server
        if "tests" in row:
            row["tests"] = [t for t in row["tests"] if not t.get("hidden")]
    return rows

@router.post("/admin/content/{kind}", status_code=201)
def create_content(kind: str, body: dict, _: User = Depends(admin_only)):
    model, schema = content_type(kind)
    with Session() as db:
        row = model()
        assign(row, validated(schema, body))
        db.add(row)
        db.commit()
    return {"id": row.id}

@router.post("/admin/content/{kind}/{item_id}")
def update_content(kind: str, item_id: int, body: dict, _: User = Depends(admin_only)):
    model, schema = content_type(kind)
    with Session() as db:
        row = db.get(model, item_id)
        if not row:
            raise HTTPException(404, "Not found.")
        assign(row, validated(schema, body))
        db.commit()
    return {"id": item_id}

@router.post("/admin/content/{kind}/{item_id}/delete")
def delete_content(kind: str, item_id: int, _: User = Depends(admin_only)):
    model, _schema = content_type(kind)
    with Session() as db:
        row = db.get(model, item_id)
        if not row:
            raise HTTPException(404, "Not found.")
        db.delete(row)
        db.commit()
    return {"deleted": True}

@router.get("/admin/content/{kind}")
def admin_list_content(kind: str, _: User = Depends(admin_only)):
    model, _schema = content_type(kind)
    with Session() as db:
        return [serialize(row) for row in db.scalars(select(model).order_by(model.id))]

@router.get("/admin/algorithms/{item_id}/versions")
def versions(item_id: int, _: User = Depends(admin_only)):
    with Session() as db:
        row = db.get(Algorithm, item_id)
        if not row:
            raise HTTPException(404, "Not found.")
        return [{"at": v.at.isoformat(), **v.data} for v in row.versions]
