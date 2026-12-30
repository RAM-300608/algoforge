import logging, os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import activity, admin, auth, benchmarks, content, judge, users

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")

app = FastAPI(title="AlgoForge API")
app.add_middleware(CORSMiddleware, allow_origins=os.getenv("FRONTEND_URL", "http://localhost:5173").split(","),
                   allow_methods=["*"], allow_headers=["*"])
@app.middleware("http")
async def security_headers(request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    return response

for module in (auth, users, activity, benchmarks, content, judge, admin):
    app.include_router(module.router)
