"""TaskFlow FastAPI application."""

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware

# Import all domain models so SQLAlchemy resolves cross-module relationships.
import app.models  # noqa: F401

from app.api.v1.api_router import api_router
from app.core.config import settings
from app.core.logging import setup_logging
from app.middleware.body_limit import BodySizeLimitMiddleware
from app.middleware.errors import ErrorHandlerMiddleware
from app.middleware.request_log import RequestLogMiddleware

setup_logging()

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    openapi_url="/api/v1/openapi.json",
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_origin_regex=settings.cors_origin_regex,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Custom middleware
app.add_middleware(ErrorHandlerMiddleware)
app.add_middleware(RequestLogMiddleware)

app.add_middleware(
    BodySizeLimitMiddleware,
    limits={
        "/api/v1/auth/signup": settings.SIGNUP_MAX_BODY_BYTES,
        "/api/v1/auth/password-recovery": settings.RECOVERY_MAX_BODY_BYTES,
    },
)


@app.exception_handler(RequestValidationError)
async def validation_error_handler(request: Request, exc: RequestValidationError):
    # Return only location and message; never echo submitted input (may hold passwords).
    errors = [{"loc": list(e["loc"]), "msg": e["msg"]} for e in exc.errors()]
    return JSONResponse(status_code=422, content={"detail": errors})


app.include_router(api_router, prefix="/api/v1")


@app.get("/health", tags=["health"])
def health():
    return {"status": "ok", "service": settings.APP_NAME}
