"""Authentication service."""

import hashlib
import logging
import re
import secrets
from datetime import datetime, timedelta, timezone

from fastapi import HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    hash_password,
    verify_password,
)
from app.models.user import User
from app.models.user_session import UserSession
from app.repositories.password_reset import PasswordResetRepository
from app.repositories.user import UserRepository
from app.schemas.token import Token

logger = logging.getLogger("taskflow.auth")

SIGNUP_MESSAGE = "Thanks for signing up. You can now log in to continue."
RECOVERY_MESSAGE = (
    "If an account exists for this email, we've sent a recovery link."
)


def _hash_recovery_token(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def deliver_recovery_token(user: User, token: str) -> None:
    """Hand the raw recovery token to the user (e.g. by email).

    No mail sender exists in this project yet, so this is intentionally a
    no-op hook. It must never log or persist the raw token.
    """


def _generate_username(email: str) -> str:
    local = re.sub(r"[^a-z0-9]+", "", email.split("@", 1)[0].lower())[:40] or "user"
    return f"{local}_{secrets.token_hex(4)}"


class AuthService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.users = UserRepository(db)

    def register(self, email: str, username: str, password: str, full_name: str | None) -> User:
        if self.users.get_by_email(email):
            raise HTTPException(status_code=400, detail="Email already registered")
        if self.users.get_by_username(username):
            raise HTTPException(status_code=400, detail="Username already taken")

        user = self.users.create(
            {
                "email": email,
                "username": username,
                "password_hash": hash_password(password),
                "full_name": full_name,
                "is_active": True,
                "is_verified": False,
            }
        )
        return user

    def signup(self, email: str, password: str) -> str:
        """Create an account from email + password (email already normalised).

        Returns the same message whether or not the email is already registered,
        so the response cannot be used to enumerate accounts. The password is
        hashed on every path to keep response timing similar.
        """
        password_hash = hash_password(password)
        if self.users.get_by_email_ci(email):
            return SIGNUP_MESSAGE

        for _ in range(3):
            try:
                self.users.create(
                    {
                        "email": email,
                        "username": _generate_username(email),
                        "password_hash": password_hash,
                        "full_name": None,
                        "is_active": True,
                        "is_verified": False,
                    }
                )
                return SIGNUP_MESSAGE
            except IntegrityError:
                # Lost a race on the unique email index, or a username clash.
                self.db.rollback()
                if self.users.get_by_email_ci(email):
                    return SIGNUP_MESSAGE
        logger.error("Sign-up failed after retries")
        raise HTTPException(status_code=500, detail="Could not complete sign-up")

    def request_password_recovery(self, email: str) -> str:
        """Create a single-use recovery token if the account exists.

        Always returns the same message (email already normalised), and never
        raises for account-specific failures, so the response cannot be used
        to find out who has an account. Only a SHA-256 hash of the token is
        stored; a new token invalidates the user's older ones.
        """
        try:
            user = self.users.get_by_email_ci(email)
            if user and user.is_active:
                token = secrets.token_urlsafe(settings.RECOVERY_TOKEN_BYTES)
                tokens = PasswordResetRepository(self.db)
                tokens.invalidate_for_user(user.id)
                tokens.add(
                    user.id,
                    _hash_recovery_token(token),
                    datetime.now(timezone.utc)
                    + timedelta(minutes=settings.RECOVERY_TOKEN_TTL_MINUTES),
                )
                self.db.commit()
                deliver_recovery_token(user, token)
        except Exception:
            self.db.rollback()
            logger.error("Password recovery processing failed")
        return RECOVERY_MESSAGE

    def authenticate(self, email: str, password: str) -> User:
        user = self.users.get_by_email_ci(email)
        if not user or not verify_password(password, user.password_hash):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect email or password",
            )
        if not user.is_active:
            raise HTTPException(status_code=400, detail="Inactive user")
        return user

    def issue_tokens(self, user: User) -> Token:
        access_token = create_access_token(
            data={"sub": str(user.id), "type": "access"}
        )
        refresh_token = create_refresh_token(
            data={"sub": str(user.id), "type": "refresh"}
        )
        return Token(
            access_token=access_token,
            refresh_token=refresh_token,
            token_type="bearer",
            expires_in=900,
        )

    def refresh_access_token(self, refresh_token: str) -> Token:
        try:
            payload = decode_token(refresh_token)
        except Exception:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid refresh token",
            )
        if payload.get("type") != "refresh":
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token type",
            )
        user_id = payload.get("sub")
        user = self.db.query(User).filter(User.id == user_id, User.deleted_at.is_(None)).first()
        if not user or not user.is_active:
            raise HTTPException(status_code=401, detail="User not found or inactive")
        return self.issue_tokens(user)
