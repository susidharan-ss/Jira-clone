"""User routes."""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.v1.deps import CurrentUser, DbSession
from app.core.database import SessionLocal
from app.models.user import User
from app.schemas.user import UserOut, UserUpdate, PasswordChange
from app.services.user import UserService

router = APIRouter(prefix="/users", tags=["users"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.get("/me", response_model=UserOut)
def get_me(current_user: CurrentUser):
    return current_user


@router.patch("/me", response_model=UserOut)
def update_me(
    payload: UserUpdate,
    current_user: CurrentUser,
    db: Session = Depends(get_db),
):
    service = UserService(db)
    return service.update_profile(current_user, payload)


@router.post("/change-password", status_code=204)
def change_password(
    payload: PasswordChange,
    current_user: CurrentUser,
    db: Session = Depends(get_db),
):
    service = UserService(db)
    service.change_password(current_user, payload)
    return None
