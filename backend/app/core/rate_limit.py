"""In-process sliding-window rate limiter for public endpoints.

Limitations: state is per process (not shared between workers) and is lost on
restart. For multi-worker production use, back this with Redis. Keys are
hashed so no raw email address is held in memory or logs.
"""

import hashlib
import threading
import time
from collections import defaultdict, deque

from fastapi import HTTPException, Request

from app.core.config import settings
from app.schemas.auth import PasswordRecoveryRequest, SignupRequest


class SlidingWindowLimiter:
    def __init__(self) -> None:
        self._hits: dict[str, deque[float]] = defaultdict(deque)
        self._lock = threading.Lock()

    def hit(self, key: str, limit: int, window: float) -> float | None:
        """Record a hit. Returns seconds to wait if over the limit, else None."""
        now = time.monotonic()
        with self._lock:
            q = self._hits[key]
            while q and q[0] <= now - window:
                q.popleft()
            if len(q) >= limit:
                return max(q[0] + window - now, 1.0)
            q.append(now)
            return None

    def reset(self) -> None:
        with self._lock:
            self._hits.clear()


limiter = SlidingWindowLimiter()


def _digest(value: str) -> str:
    return hashlib.sha256(value.encode("utf-8")).hexdigest()


def signup_rate_limit(request: Request, payload: SignupRequest) -> None:
    """Dependency: limit sign-up attempts per client IP and per email."""
    window = settings.SIGNUP_RATE_LIMIT_WINDOW_SECONDS
    ip = request.client.host if request.client else "unknown"
    checks = (
        (f"signup:ip:{_digest(ip)}", settings.SIGNUP_RATE_LIMIT_PER_IP),
        (f"signup:email:{_digest(payload.email)}", settings.SIGNUP_RATE_LIMIT_PER_EMAIL),
    )
    for key, limit in checks:
        retry_after = limiter.hit(key, limit, window)
        if retry_after is not None:
            raise HTTPException(
                status_code=429,
                detail="Too many sign-up attempts. Please try again later.",
                headers={"Retry-After": str(int(retry_after))},
            )


def recovery_rate_limit(request: Request, payload: PasswordRecoveryRequest) -> None:
    """Dependency: limit recovery requests per client IP and per email.

    Applies to every email alike, so a 429 reveals nothing about an account.
    """
    window = settings.RECOVERY_RATE_LIMIT_WINDOW_SECONDS
    ip = request.client.host if request.client else "unknown"
    checks = (
        (f"recovery:ip:{_digest(ip)}", settings.RECOVERY_RATE_LIMIT_PER_IP),
        (f"recovery:email:{_digest(payload.email)}", settings.RECOVERY_RATE_LIMIT_PER_EMAIL),
    )
    for key, limit in checks:
        retry_after = limiter.hit(key, limit, window)
        if retry_after is not None:
            raise HTTPException(
                status_code=429,
                detail="Too many recovery requests. Please try again later.",
                headers={"Retry-After": str(int(retry_after))},
            )
