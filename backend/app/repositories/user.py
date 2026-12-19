"""User repository."""

from typing import Optional

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.user import User
from app.repositories.base import BaseRepository


class UserRepository(BaseRepository[User]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, User)

    def get_by_email(self, email: str) -> Optional[User]:
        return (
            self.db.query(User)
            .filter(User.email == email, User.deleted_at.is_(None))
            .first()
        )

    def get_by_username(self, username: str) -> Optional[User]:
        return (
            self.db.query(User)
            .filter(User.username == username, User.deleted_at.is_(None))
            .first()
        )

    def get_by_email_ci(self, email: str) -> Optional[User]:
        """Case-insensitive lookup (matches the lower(email) unique index)."""
        return (
            self.db.query(User)
            .filter(func.lower(User.email) == email.lower(), User.deleted_at.is_(None))
            .first()
        )
