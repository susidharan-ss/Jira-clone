"""User service."""

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.core.security import hash_password, verify_password
from app.models.user import User
from app.repositories.user import UserRepository
from app.schemas.user import UserUpdate, PasswordChange


class UserService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.users = UserRepository(db)

    def get_profile(self, user: User) -> User:
        return user

    def update_profile(self, user: User, profile_in: UserUpdate) -> User:
        data = profile_in.model_dump(exclude_unset=True)
        return self.users.update(user, data)

    def change_password(self, user: User, pc: PasswordChange) -> None:
        if not verify_password(pc.current_password, user.password_hash):
            raise HTTPException(status_code=400, detail="Current password is incorrect")
        self.users.update(
            user, {"password_hash": hash_password(pc.new_password)}
        )
