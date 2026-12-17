"""Project routes."""

from typing import List
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.v1.deps import CurrentUser, DbSession
from app.core.database import SessionLocal
from app.models.organization import Organization
from app.models.user import User
from app.repositories.project import ProjectRepository, ProjectMemberRepository
from app.schemas.issue import IssueCreate, IssueOut
from app.schemas.project import (
    ProjectCreate,
    ProjectOut,
    ProjectUpdate,
    ProjectMemberOut,
    ProjectMemberAdd,
)
from app.services.issue import IssueService
from app.services.project import ProjectService

router = APIRouter(prefix="/projects", tags=["projects"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def get_org_for_user(db: Session, user: User) -> Organization:
    # In Phase 2 the user's organization is derived from their memberships.
    from app.models.user_role import UserRole

    membership = (
        db.query(UserRole)
        .filter(UserRole.user_id == user.id)
        .order_by(UserRole.created_at.desc())
        .first()
    )
    if not membership:
        raise HTTPException(status_code=400, detail="User is not a member of any organization")
    org = db.query(Organization).filter(Organization.id == membership.organization_id).first()
    if not org:
        raise HTTPException(status_code=404, detail="Organization not found")
    return org


@router.post("", response_model=ProjectOut, status_code=201)
def create_project(
    payload: ProjectCreate,
    current_user: CurrentUser,
    db: DbSession,
):
    org = get_org_for_user(db, current_user)
    service = ProjectService(db)
    return service.create(org=org, owner=current_user, project_in=payload)


@router.get("", response_model=List[ProjectOut])
def list_projects(current_user: CurrentUser, db: DbSession):
    org = get_org_for_user(db, current_user)
    service = ProjectService(db)
    return service.get_multi_by_organization(org.id)


@router.get("/{project_id}", response_model=ProjectOut)
def get_project(project_id: UUID, current_user: CurrentUser, db: DbSession):
    service = ProjectService(db)
    project = service.get(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project


@router.post("/{project_id}/issues", response_model=IssueOut, status_code=201)
def create_issue_in_project(
    project_id: UUID,
    payload: IssueCreate,
    current_user: CurrentUser,
    db: DbSession,
):
    service = IssueService(db)
    return service.create(project_id=project_id, creator=current_user, issue_in=payload)


@router.patch("/{project_id}", response_model=ProjectOut)
def update_project(
    project_id: UUID,
    payload: ProjectUpdate,
    current_user: CurrentUser,
    db: DbSession,
):
    service = ProjectService(db)
    project = service.get(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return service.update(project, payload)


@router.post("/{project_id}/archive", response_model=ProjectOut)
def archive_project(project_id: UUID, current_user: CurrentUser, db: DbSession):
    service = ProjectService(db)
    project = service.get(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return service.archive(project)


@router.get("/{project_id}/members", response_model=List[ProjectMemberOut])
def list_project_members(project_id: UUID, current_user: CurrentUser, db: DbSession):
    service = ProjectService(db)
    project = service.get(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    members = service.members.get_multi_by_project(project_id)
    # enrich with user info
    result = []
    for m in members:
        user = db.query(User).filter(User.id == m.user_id).first()
        result.append(
            ProjectMemberOut(
                id=m.id,
                project_id=m.project_id,
                user_id=m.user_id,
                user_email=user.email if user else "",
                user_username=user.username if user else "",
                role_id=m.role_id,
                role_name=None,
                created_at=m.created_at,
            )
        )
    return result


@router.post("/{project_id}/members", response_model=ProjectMemberOut, status_code=201)
def add_project_member(
    project_id: UUID,
    payload: ProjectMemberAdd,
    current_user: CurrentUser,
    db: DbSession,
):
    service = ProjectService(db)
    project = service.get(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    member = service.add_member(project, payload.user_id, payload.role_id)
    return ProjectMemberOut(
        id=member.id,
        project_id=member.project_id,
        user_id=member.user_id,
        user_email="",
        user_username="",
        role_id=member.role_id,
        role_name=None,
        created_at=member.created_at,
    )
