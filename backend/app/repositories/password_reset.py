"""Password reset token repository."""

import uuid
from datetime import datetime

from sqlalchemy import func, update
from sqlalchemy.orm import Session

from app.models.password_reset_token import PasswordResetToken


class PasswordResetRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def invalidate_for_user(self, user_id: uuid.UUID) -> None:
        """Mark all of a user's unused tokens as used (no commit)."""
        self.db.execute(
            update(PasswordResetToken)
            .where(PasswordResetToken.user_id == user_id, PasswordResetToken.used_at.is_(None))
            .values(used_at=func.now())
        )

    def add(self, user_id: uuid.UUID, token_hash: str, expires_at: datetime) -> PasswordResetToken:
        """Stage a new token (no commit)."""
        obj = PasswordResetToken(user_id=user_id, token_hash=token_hash, expires_at=expires_at)
        self.db.add(obj)
        return obj
