"""Authentication service."""

from datetime import timedelta

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    hash_password,
    verify_password,
)
from app.models.user import User
from app.models.user_session import UserSession
from app.repositories.user import UserRepository
from app.schemas.token import Token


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

    def authenticate(self, email: str, password: str) -> User:
        user = self.users.get_by_email(email)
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
