"""Sprint routes - sprint planning, start/complete, and issue assignment."""

from typing import List

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from uuid import UUID

from app.api.v1.deps import CurrentUser, DbSession
from app.api.v1.projects import get_org_for_user
from app.core.database import SessionLocal
from app.models.project import Project
from app.models.sprint import Sprint
from app.schemas.sprint import (
    SprintCreate,
    SprintIssueAdd,
    SprintIssueOut,
    SprintOut,
    SprintUpdate,
)
from app.services.sprint import SprintService

router = APIRouter(prefix="/sprints", tags=["sprints"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def _project_for_user(db: Session, current_user: CurrentUser, project_id: UUID) -> Project:
    org = get_org_for_user(db, current_user)
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    if project.organization_id != org.id:
        raise HTTPException(status_code=403, detail="Project not in your organization")
    return project


@router.get("", response_model=List[SprintOut])
def list_sprints(
    project_id: UUID = Query(..., description="Project id"),
    current_user: CurrentUser = None,
    db: DbSession = None,
):
    _project_for_user(db, current_user, project_id)
    service = SprintService(db)
    return service.get_multi_by_project(project_id)


@router.post("", response_model=SprintOut, status_code=201)
def create_sprint(
    payload: SprintCreate,
    current_user: CurrentUser,
    db: DbSession,
):
    project = _project_for_user(db, current_user, payload.project_id)
    service = SprintService(db)
    return service.create(project, payload)


@router.get("/{sprint_id}", response_model=SprintOut)
def get_sprint(sprint_id: UUID, current_user: CurrentUser, db: DbSession):
    service = SprintService(db)
    sprint = service.get(sprint_id)
    if not sprint:
        raise HTTPException(status_code=404, detail="Sprint not found")
    _project_for_user(db, current_user, sprint.project_id)
    return sprint


@router.patch("/{sprint_id}", response_model=SprintOut)
def update_sprint(
    sprint_id: UUID,
    payload: SprintUpdate,
    current_user: CurrentUser,
    db: DbSession,
):
    service = SprintService(db)
    sprint = service.get(sprint_id)
    if not sprint:
        raise HTTPException(status_code=404, detail="Sprint not found")
    _project_for_user(db, current_user, sprint.project_id)
    return service.update(sprint, payload)


@router.delete("/{sprint_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_sprint(sprint_id: UUID, current_user: CurrentUser, db: DbSession):
    service = SprintService(db)
    sprint = service.get(sprint_id)
    if not sprint:
        raise HTTPException(status_code=404, detail="Sprint not found")
    _project_for_user(db, current_user, sprint.project_id)
    service.sprints.delete(sprint)
    return None


@router.post("/{sprint_id}/start", response_model=SprintOut)
def start_sprint(sprint_id: UUID, current_user: CurrentUser, db: DbSession):
    service = SprintService(db)
    sprint = service.get(sprint_id)
    if not sprint:
        raise HTTPException(status_code=404, detail="Sprint not found")
    _project_for_user(db, current_user, sprint.project_id)
    return service.start(sprint_id)


@router.post("/{sprint_id}/complete", response_model=SprintOut)
def complete_sprint(sprint_id: UUID, current_user: CurrentUser, db: DbSession):
    service = SprintService(db)
    sprint = service.get(sprint_id)
    if not sprint:
        raise HTTPException(status_code=404, detail="Sprint not found")
    _project_for_user(db, current_user, sprint.project_id)
    return service.complete(sprint_id)


@router.get("/{sprint_id}/issues")
def list_sprint_issues(sprint_id: UUID, current_user: CurrentUser, db: DbSession):
    service = SprintService(db)
    sprint = service.get(sprint_id)
    if not sprint:
        raise HTTPException(status_code=404, detail="Sprint not found")
    _project_for_user(db, current_user, sprint.project_id)
    issues = service.get_issues(sprint_id)
    return [
        {
            "id": str(issue.id),
            "issue_key": issue.issue_key,
            "summary": issue.summary,
            "status_id": str(issue.status_id) if issue.status_id else None,
            "position": issue.position,
        }
        for issue in issues
    ]


@router.post("/{sprint_id}/issues", response_model=SprintIssueOut, status_code=201)
def add_issue_to_sprint(
    sprint_id: UUID,
    payload: SprintIssueAdd,
    current_user: CurrentUser,
    db: DbSession,
):
    service = SprintService(db)
    sprint = service.get(sprint_id)
    if not sprint:
        raise HTTPException(status_code=404, detail="Sprint not found")
    _project_for_user(db, current_user, sprint.project_id)
    return service.add_issue(sprint_id, payload)


@router.delete("/{sprint_id}/issues/{issue_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_issue_from_sprint(
    sprint_id: UUID,
    issue_id: UUID,
    current_user: CurrentUser,
    db: DbSession,
):
    service = SprintService(db)
    sprint = service.get(sprint_id)
    if not sprint:
        raise HTTPException(status_code=404, detail="Sprint not found")
    _project_for_user(db, current_user, sprint.project_id)
    service.remove_issue(sprint_id, issue_id)
    return None
