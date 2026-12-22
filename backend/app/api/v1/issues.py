"""Issue routes - core issue tracking."""

from typing import List
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Path, status, Query
from sqlalchemy.orm import Session

from app.api.v1.deps import CurrentUser, DbSession
from app.core.database import SessionLocal
from app.models.project import Project
from app.models.user import User
from app.schemas.issue import (
    IssueCreate,
    IssueOut,
    IssueUpdate,
    IssueTransition,
    IssueCommentCreate,
    IssueCommentOut,
    IssueWorklogCreate,
    IssueWorklogOut,
    IssueHistoryOut,
    IssueListItem,
)
from app.schemas.sprint import IssueReorderBatch
from app.services.issue import IssueService

router = APIRouter(prefix="/issues", tags=["issues"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# Static-path routes must be registered BEFORE the parametric "/{issue_key}"
# routes so that Starlette matches them first (e.g. "/issues/backlog" is not
# mistaken for an issue key).


@router.patch("/reorder", status_code=status.HTTP_204_NO_CONTENT)
def reorder_issues(
    payload: IssueReorderBatch,
    current_user: CurrentUser,
    db: DbSession,
):
    """Persist drag-and-drop reorder: position, status_id (column), sprint_id."""
    service = IssueService(db)
    for update in payload.updates:
        issue = service.get_by_id(update.issue_id)
        if not issue:
            continue
        issue.position = update.position
        if update.status_id is not None:
            issue.status_id = update.status_id
        if update.sprint_id is not None:
            issue.sprint_id = update.sprint_id
        db.add(issue)
    db.commit()
    return None


@router.get("/backlog")
def backlog(
    project_id: UUID = Query(..., description="Project id"),
    current_user: CurrentUser = None,
    db: DbSession = None,
):
    """Issues not assigned to a sprint (the backlog), ordered by position."""
    from app.api.v1.projects import get_org_for_user

    org = get_org_for_user(db, current_user)
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    if project.organization_id != org.id:
        raise HTTPException(status_code=403, detail="Project not in your organization")
    service = IssueService(db)
    issues = service.issues.get_multi_by_project_not_in_sprint(project_id)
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


@router.get("", response_model=List[IssueListItem])
def list_issues(
    current_user: CurrentUser,
    db: DbSession,
    tab: str = Query("recommended", description="recommended|assigned|starred|worked_on|viewed"),
    q: str | None = Query(None, max_length=200, description="Search summary or key"),
    limit: int = Query(50, ge=1, le=100),
):
    """Issues for the home screen tabs and the global search, scoped to the caller's org."""
    from app.api.v1.projects import get_org_for_user

    org = get_org_for_user(db, current_user)
    return IssueService(db).list_for_home(org.id, current_user, tab=tab, q=q, limit=limit)


@router.get("/assigned-count")
def assigned_count(current_user: CurrentUser, db: DbSession):
    from app.api.v1.projects import get_org_for_user

    org = get_org_for_user(db, current_user)
    return {"count": IssueService(db).count_assigned(org.id, current_user)}


@router.put("/{issue_key}/star", status_code=204)
def star_issue(issue_key: str, current_user: CurrentUser, db: DbSession):
    from app.api.v1.projects import get_org_for_user

    org = get_org_for_user(db, current_user)
    IssueService(db).set_star(org.id, current_user, issue_key, True)


@router.delete("/{issue_key}/star", status_code=204)
def unstar_issue(issue_key: str, current_user: CurrentUser, db: DbSession):
    from app.api.v1.projects import get_org_for_user

    org = get_org_for_user(db, current_user)
    IssueService(db).set_star(org.id, current_user, issue_key, False)


@router.post("/{issue_key}/view", status_code=204)
def record_issue_view(issue_key: str, current_user: CurrentUser, db: DbSession):
    from app.api.v1.projects import get_org_for_user

    org = get_org_for_user(db, current_user)
    IssueService(db).mark_viewed(org.id, current_user, issue_key)


@router.get("/{issue_key}", response_model=IssueOut)
def get_issue(
    current_user: CurrentUser,
    db: DbSession,
    issue_key: str = Path(..., description="Issue key, e.g. OMP-101"),
):
    from app.api.v1.projects import get_org_for_user

    org = get_org_for_user(db, current_user)
    return IssueService(db).get(org.id, issue_key)


@router.patch("/{issue_key}", response_model=IssueOut)
def update_issue(
    issue_key: str,
    payload: IssueUpdate,
    current_user: CurrentUser,
    db: DbSession,
):
    service = IssueService(db)
    return service.update(issue_key, current_user, payload)


@router.post("/{issue_key}/transition", response_model=IssueOut)
def transition_issue(
    issue_key: str,
    payload: IssueTransition,
    current_user: CurrentUser,
    db: DbSession,
):
    from app.api.v1.projects import get_org_for_user

    org = get_org_for_user(db, current_user)
    service = IssueService(db)
    return service.transition(org.id, issue_key, current_user, payload)


@router.post("/{issue_key}/comments", response_model=IssueCommentOut, status_code=201)
def add_issue_comment(
    issue_key: str,
    payload: IssueCommentCreate,
    current_user: CurrentUser,
    db: DbSession,
):
    from app.api.v1.projects import get_org_for_user

    org = get_org_for_user(db, current_user)
    service = IssueService(db)
    return service.add_comment(org.id, issue_key, current_user, payload)


@router.get("/{issue_key}/comments", response_model=List[IssueCommentOut])
def list_issue_comments(
    issue_key: str,
    current_user: CurrentUser,
    db: DbSession,
):
    from app.api.v1.projects import get_org_for_user

    org = get_org_for_user(db, current_user)
    return IssueService(db).get_comments(org.id, issue_key)


@router.post("/{issue_key}/worklogs", response_model=IssueWorklogOut, status_code=201)
def add_issue_worklog(
    issue_key: str,
    payload: IssueWorklogCreate,
    current_user: CurrentUser,
    db: DbSession,
):
    from app.api.v1.projects import get_org_for_user

    org = get_org_for_user(db, current_user)
    service = IssueService(db)
    return service.add_worklog(org.id, issue_key, current_user, payload)


@router.get("/{issue_key}/worklogs", response_model=List[IssueWorklogOut])
def list_issue_worklogs(issue_key: str, current_user: CurrentUser, db: DbSession):
    from app.api.v1.projects import get_org_for_user

    org = get_org_for_user(db, current_user)
    return IssueService(db).get_worklogs(org.id, issue_key)


@router.get("/{issue_key}/history", response_model=List[IssueHistoryOut])
def list_issue_history(issue_key: str, current_user: CurrentUser, db: DbSession):
    from app.api.v1.projects import get_org_for_user

    org = get_org_for_user(db, current_user)
    return IssueService(db).get_history(org.id, issue_key)


@router.delete("/{issue_key}", status_code=204)
def delete_issue(issue_key: str, current_user: CurrentUser, db: DbSession):
    service = IssueService(db)
    service.delete(issue_key)
    return None
