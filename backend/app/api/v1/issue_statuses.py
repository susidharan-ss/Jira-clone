"""Issue status routes."""

from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.v1.deps import CurrentUser, DbSession
from app.core.database import SessionLocal
from app.models.organization import Organization
from app.models.user_role import UserRole
from app.models.issue_status import IssueStatus
from app.repositories.lookup import IssueStatusRepository
from app.schemas.issue_type import IssueStatusCreate, IssueStatusOut

router = APIRouter(prefix="/issue-statuses", tags=["issue-statuses"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def get_org(db: Session, current_user: CurrentUser) -> Organization:
    membership = (
        db.query(UserRole).filter(UserRole.user_id == current_user.id)
        .order_by(UserRole.created_at.desc()).first()
    )
    if not membership:
        raise HTTPException(status_code=400, detail="User is not in an organization")
    org = db.query(Organization).filter(Organization.id == membership.organization_id).first()
    if not org:
        raise HTTPException(status_code=404, detail="Organization not found")
    return org


@router.get("", response_model=List[IssueStatusOut])
def list_issue_statuses(current_user: CurrentUser, db: DbSession):
    org = get_org(db, current_user)
    return IssueStatusRepository(db).get_multi_by_organization(org.id)


@router.post("", response_model=IssueStatusOut, status_code=201)
def create_issue_status(
    payload: IssueStatusCreate,
    current_user: CurrentUser,
    db: DbSession,
):
    org = get_org(db, current_user)
    repo = IssueStatusRepository(db)
    status = repo.create(
        {
            "organization_id": org.id,
            "name": payload.name,
            "category": payload.category,
            "color": payload.color,
            "is_initial": payload.is_initial,
            "is_terminal": payload.is_terminal,
        }
    )
    return status
