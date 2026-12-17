"""TaskFlow FastAPI application."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Import all domain models so SQLAlchemy resolves cross-module relationships.
import app.models  # noqa: F401

from app.api.v1.api_router import api_router
from app.core.config import settings
from app.core.logging import setup_logging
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
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Custom middleware
app.add_middleware(ErrorHandlerMiddleware)
app.add_middleware(RequestLogMiddleware)

app.include_router(api_router, prefix="/api/v1")


@app.get("/health", tags=["health"])
def health():
    return {"status": "ok", "service": settings.APP_NAME}
