import logging
from uuid import uuid4

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from redis import Redis
from sqlalchemy import text
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.api.v1.auth import router as auth_router
from app.api.v1.public import router as public_router
from app.api.v1.student import router as student_router
from app.core.config import get_settings
from app.core.errors import envelope, error_body, http_exception_handler, validation_exception_handler
from app.db.session import engine

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger("spit")

settings = get_settings()
app = FastAPI(title="SP Institute of Technology API", version="0.1.0", docs_url="/api/docs", redoc_url="/api/redoc")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin, "http://localhost:4173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_exception_handler(StarletteHTTPException, http_exception_handler)
app.add_exception_handler(RequestValidationError, validation_exception_handler)
app.include_router(public_router, prefix="/api/v1")
app.include_router(auth_router, prefix="/api/v1")
app.include_router(student_router, prefix="/api/v1")


@app.middleware("http")
async def request_id_middleware(request: Request, call_next):
    request_id = request.headers.get("x-request-id", str(uuid4()))
    response = await call_next(request)
    response.headers["x-request-id"] = request_id
    logger.info("%s %s %s", request.method, request.url.path, response.status_code)
    return response


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/health/ready")
def ready():
    postgres_ok = False
    redis_ok = False
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        postgres_ok = True
    except Exception:
        postgres_ok = False
    try:
        Redis.from_url(settings.redis_url).ping()
        redis_ok = True
    except Exception:
        redis_ok = False
    payload = {"status": "ok" if postgres_ok and redis_ok else "degraded", "postgres": postgres_ok, "redis": redis_ok}
    if not (postgres_ok and redis_ok):
        return JSONResponse(status_code=503, content=payload)
    return payload


@app.get("/api/v1")
def api_root():
    return envelope({"name": settings.app_name, "version": "0.1.0"})
