from typing import List

from pydantic import field_validator
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Environment-based application configuration."""

    APP_NAME: str = "TaskFlow"
    APP_VERSION: str = "1.0.0"
    ENVIRONMENT: str = "development"
    DEBUG: bool = True

    # PostgreSQL
    DATABASE_URL: str = "postgresql+psycopg2://taskflow:taskflow@localhost:5432/taskflow"

    # Redis / Celery
    REDIS_URL: str = "redis://localhost:6379/0"
    CELERY_BROKER_URL: str = "redis://localhost:6379/1"
    CELERY_RESULT_BACKEND: str = "redis://localhost:6379/1"

    # Security
    SECRET_KEY: str = "dev-secret-key-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 15
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    BCRYPT_ROUNDS: int = 12

    # Sign-up abuse protection
    SIGNUP_RATE_LIMIT_PER_IP: int = 10
    SIGNUP_RATE_LIMIT_PER_EMAIL: int = 3
    SIGNUP_RATE_LIMIT_WINDOW_SECONDS: int = 900
    SIGNUP_MAX_BODY_BYTES: int = 4096

    # Password recovery
    RECOVERY_TOKEN_BYTES: int = 32
    RECOVERY_TOKEN_TTL_MINUTES: int = 30
    RECOVERY_RATE_LIMIT_PER_IP: int = 10
    RECOVERY_RATE_LIMIT_PER_EMAIL: int = 3
    RECOVERY_RATE_LIMIT_WINDOW_SECONDS: int = 900
    RECOVERY_MAX_BODY_BYTES: int = 1024

    # CORS (comma-separated in .env)
    CORS_ORIGINS: str = (
        "http://localhost:5173,http://127.0.0.1:5173,"
        "http://localhost:3000,http://127.0.0.1:3000"
    )
    # Non-production only: also allow localhost / 127.0.0.1 on any port (Vite
    # falls back to 5174+ when 5173 is busy).
    CORS_DEV_ORIGIN_REGEX: str = r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$"

    @property
    def cors_origins_list(self) -> List[str]:
        # Origins are compared as exact strings, so drop trailing slashes.
        return [
            origin.strip().rstrip("/")
            for origin in self.CORS_ORIGINS.split(",")
            if origin.strip()
        ]

    @property
    def cors_origin_regex(self) -> str | None:
        if self.ENVIRONMENT.lower() == "production":
            return None
        return self.CORS_DEV_ORIGIN_REGEX or None

    model_config = {
        "env_file": ".env",
        "env_file_encoding": "utf-8",
        "case_sensitive": True,
        "extra": "ignore",
    }


settings = Settings()
