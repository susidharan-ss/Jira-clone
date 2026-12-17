"""Issue type routes."""

from typing import List
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.v1.deps import CurrentUser, DbSession
from app.core.database import SessionLocal
from app.models.organization import Organization
from app.models.user_role import UserRole
from app.models.issue_type import IssueType
from app.repositories.lookup import IssueTypeRepository
from app.schemas.issue_type import IssueTypeCreate, IssueTypeOut

router = APIRouter(prefix="/issue-types", tags=["issue-types"])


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


@router.get("", response_model=List[IssueTypeOut])
def list_issue_types(current_user: CurrentUser, db: DbSession):
    org = get_org(db, current_user)
    return IssueTypeRepository(db).get_multi_by_organization(org.id)


@router.post("", response_model=IssueTypeOut, status_code=201)
def create_issue_type(
    payload: IssueTypeCreate,
    current_user: CurrentUser,
    db: DbSession,
):
    org = get_org(db, current_user)
    repo = IssueTypeRepository(db)
    issue_type = repo.create(
        {"organization_id": org.id, "name": payload.name, "description": payload.description, "color": payload.color}
    )
    return issue_type
