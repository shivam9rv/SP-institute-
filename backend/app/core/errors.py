from typing import Any

from fastapi import Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException


def envelope(data: Any = None, meta: Any = None, error: Any = None) -> dict[str, Any]:
    return {"data": data, "meta": meta, "error": error}


def error_body(code: str, message: str, details: list[dict[str, str]] | None = None) -> dict[str, Any]:
    return envelope(
        error={
            "code": code,
            "message": message,
            "details": details or [],
        }
    )


async def http_exception_handler(_: Request, exc: StarletteHTTPException) -> JSONResponse:
    code = {
        400: "validation_error",
        401: "unauthenticated",
        403: "forbidden",
        404: "not_found",
        409: "conflict",
        423: "locked",
        429: "rate_limited",
    }.get(exc.status_code, "http_error")
    message = exc.detail if isinstance(exc.detail, str) else "Request failed"
    return JSONResponse(status_code=exc.status_code, content=error_body(code, message))


async def validation_exception_handler(_: Request, exc: RequestValidationError) -> JSONResponse:
    details = []
    for err in exc.errors():
        loc = ".".join(str(part) for part in err.get("loc", []) if part != "body")
        details.append({"field": loc or "body", "message": err.get("msg", "Invalid value")})
    return JSONResponse(
        status_code=400,
        content=error_body("validation_error", "Validation failed", details),
    )
