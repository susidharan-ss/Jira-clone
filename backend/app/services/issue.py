"""Issue service - core issue tracking with history and workflow validation."""

from datetime import datetime, timezone
from typing import Optional
from uuid import UUID

from fastapi import HTTPException
from sqlalchemy import func, or_, select, text
from sqlalchemy.orm import Session

from app.models.issue import Issue
from app.models.issue_comment import IssueComment
from app.models.issue_history import IssueHistory
from app.models.issue_status import IssueStatus
from app.models.issue_user_state import IssueUserState
from app.models.issue_worklog import IssueWorklog
from app.models.project import Project
from app.models.user import User
from app.repositories.issue import IssueRepository
from app.repositories.issue_comment import IssueCommentRepository
from app.repositories.issue_history import IssueHistoryRepository
from app.repositories.issue_worklog import IssueWorklogRepository
from app.schemas.issue import (
    IssueCreate,
    IssueUpdate,
    IssueTransition,
    IssueCommentCreate,
    IssueWorklogCreate,
)


class IssueService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.issues = IssueRepository(db)
        self.comments = IssueCommentRepository(db)
        self.history = IssueHistoryRepository(db)
        self.worklogs = IssueWorklogRepository(db)

    # ------------------------------------------------------------------ create
    def create(self, project_id: UUID, creator: User, issue_in: IssueCreate) -> Issue:
        project = (
            self.db.query(Project)
            .filter(Project.id == project_id, Project.deleted_at.is_(None))
            .first()
        )
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")

        # Lock the project row to generate a sequential issue number safely.
        # Use the monotonic counter on the project (UUIDs are not time-ordered, so
        # we must not derive the next number from the latest issue row).
        self.db.execute(
            text("SELECT 1 FROM projects WHERE id = :id FOR UPDATE"),
            {"id": str(project_id)},
        )
        # Re-fetch the locked project row so we read the current counter value.
        project = (
            self.db.query(Project)
            .filter(Project.id == project_id, Project.deleted_at.is_(None))
            .first()
        )
        number = project.next_issue_number
        issue_key = f"{project.key}-{number}"
        project.next_issue_number = number + 1
        self.db.add(project)

        issue = self.issues.create(
            {
                "project_id": project_id,
                "issue_key": issue_key,
                "summary": issue_in.summary,
                "description": issue_in.description,
                "issue_type_id": issue_in.issue_type_id,
                "status_id": issue_in.status_id,
                "priority_id": issue_in.priority_id,
                "assignee_id": issue_in.assignee_id,
                "reporter_id": issue_in.reporter_id or creator.id,
                "creator_id": creator.id,
                "epic_id": issue_in.epic_id,
                "sprint_id": issue_in.sprint_id,
                "parent_id": issue_in.parent_id,
                "start_date": issue_in.start_date,
                "due_date": issue_in.due_date,
                "original_estimate_minutes": issue_in.original_estimate_minutes,
                "remaining_estimate_minutes": issue_in.remaining_estimate_minutes,
                "creator_id": creator.id,
            }
        )
        self._record_history(issue.id, creator.id, "created", None, issue_key)
        self.db.commit()
        self.db.refresh(issue)
        return issue

    # ------------------------------------------------------------------ read
    def get(self, issue_key: str) -> Issue | None:
        return self.issues.get_by_key(issue_key)

    def get_by_id(self, issue_id: UUID) -> Issue | None:
        return self.issues.get_by_id(issue_id)

    def get_multi_by_project(self, project_id: UUID, skip: int = 0, limit: int = 100):
        return self.issues.get_multi_by_project(project_id, skip, limit)

    # ------------------------------------------------------------------ update
    def update(self, issue_key: str, user: User, issue_in: IssueUpdate) -> Issue:
        issue = self.issues.get_by_key(issue_key)
        if not issue:
            raise HTTPException(status_code=404, detail="Issue not found")

        data = issue_in.model_dump(exclude_unset=True)
        changed_fields = []
        for field, value in data.items():
            old = getattr(issue, field)
            if old != value:
                changed_fields.append((field, str(old) if old is not None else None, str(value) if value is not None else None))
                setattr(issue, field, value)

        if changed_fields:
            self.db.add(issue)
            for field, old_value, new_value in changed_fields:
                self._record_history(issue.id, user.id, field, old_value, new_value)
            self.db.commit()
        self.db.refresh(issue)
        return issue

    # ------------------------------------------------------------------ transition (workflow)
    def transition(
        self, issue_key: str, user: User, transition: IssueTransition
    ) -> Issue:
        issue = self.issues.get_by_key(issue_key)
        if not issue:
            raise HTTPException(status_code=404, detail="Issue not found")

        old_status_id = issue.status_id
        if old_status_id == transition.status_id:
            raise HTTPException(status_code=400, detail="Issue already in this status")

        # Workflow validation: the target status must exist.
        # Full workflow-engine validation (custom transitions/validators) is Phase 4.
        target_status = (
            self.db.query(IssueStatus).filter(IssueStatus.id == transition.status_id).first()
        )
        if not target_status:
            raise HTTPException(status_code=400, detail="Invalid status")

        issue.status_id = transition.status_id
        self.db.add(issue)
        self._record_history(
            issue.id, user.id, "status", str(old_status_id) if old_status_id else None, str(transition.status_id)
        )
        if transition.comment:
            self.add_comment(issue_key, user, IssueCommentCreate(body=transition.comment))
        self.db.commit()
        self.db.refresh(issue)
        return issue

    # ------------------------------------------------------------------ comment
    def add_comment(self, issue_key: str, user: User, comment_in: IssueCommentCreate) -> IssueComment:
        issue = self.issues.get_by_key(issue_key)
        if not issue:
            raise HTTPException(status_code=404, detail="Issue not found")
        comment = self.comments.create(
            {
                "issue_id": issue.id,
                "author_id": user.id,
                "body": comment_in.body,
                "body_html": comment_in.body,
            }
        )
        self._record_history(issue.id, user.id, "comment", None, "comment added")
        self.db.commit()
        self.db.refresh(comment)
        return comment

    # ------------------------------------------------------------------ worklog
    def add_worklog(self, issue_key: str, user: User, worklog_in: IssueWorklogCreate) -> IssueWorklog:
        issue = self.issues.get_by_key(issue_key)
        if not issue:
            raise HTTPException(status_code=404, detail="Issue not found")
        started_at = worklog_in.started_at or datetime.now(timezone.utc)
        worklog = self.worklogs.create(
            {
                "issue_id": issue.id,
                "user_id": user.id,
                "time_spent_minutes": worklog_in.time_spent_minutes,
                "comment": worklog_in.comment,
                "started_at": started_at,
            }
        )
        issue.time_spent_minutes = (issue.time_spent_minutes or 0) + worklog_in.time_spent_minutes
        if issue.remaining_estimate_minutes is not None:
            issue.remaining_estimate_minutes = max(0, issue.remaining_estimate_minutes - worklog_in.time_spent_minutes)
        self.db.add(issue)
        self.db.commit()
        self.db.refresh(worklog)
        return worklog

    # ------------------------------------------------------------------ delete
    def delete(self, issue_key: str) -> None:
        issue = self.issues.get_by_key(issue_key)
        if not issue:
            raise HTTPException(status_code=404, detail="Issue not found")
        self.db.delete(issue)
        self.db.commit()

    # ------------------------------------------------------------- home screen
    HOME_TABS = ("recommended", "assigned", "starred", "worked_on", "viewed")

    def _scoped(self, org_id: UUID, user: User):
        """Base query: live issues in the org's non-archived projects, with the
        caller's per-user state joined in (outer)."""
        return (
            self.db.query(Issue, IssueUserState)
            .join(Project, Project.id == Issue.project_id)
            .outerjoin(
                IssueUserState,
                (IssueUserState.issue_id == Issue.id) & (IssueUserState.user_id == user.id),
            )
            .filter(
                Project.organization_id == org_id,
                Project.deleted_at.is_(None),
                Issue.deleted_at.is_(None),
            )
        )

    def count_assigned(self, org_id: UUID, user: User) -> int:
        return self._scoped(org_id, user).filter(Issue.assignee_id == user.id).count()

    def list_for_home(
        self, org_id: UUID, user: User, tab: str = "recommended", q: Optional[str] = None, limit: int = 50
    ) -> list[dict]:
        if tab not in self.HOME_TABS:
            raise HTTPException(status_code=422, detail="Unknown tab")
        query = self._scoped(org_id, user)
        activity = Issue.updated_at
        if tab == "assigned":
            query = query.filter(Issue.assignee_id == user.id)
        elif tab == "starred":
            query = query.filter(IssueUserState.is_starred.is_(True))
        elif tab == "viewed":
            query = query.filter(IssueUserState.last_viewed_at.isnot(None))
            activity = IssueUserState.last_viewed_at
        elif tab == "worked_on":
            hist = select(IssueHistory.issue_id).where(IssueHistory.user_id == user.id)
            comm = select(IssueComment.issue_id).where(IssueComment.author_id == user.id)
            work = select(IssueWorklog.issue_id).where(IssueWorklog.user_id == user.id)
            query = query.filter(
                or_(
                    Issue.creator_id == user.id,
                    Issue.id.in_(hist),
                    Issue.id.in_(comm),
                    Issue.id.in_(work),
                )
            )
        if q and q.strip():
            term = f"%{q.strip().replace('%', '').replace('_', '')}%"
            query = query.filter(or_(Issue.summary.ilike(term), Issue.issue_key.ilike(term)))
        rows = query.order_by(activity.desc()).limit(max(1, min(limit, 100))).all()
        items = []
        for issue, state in rows:
            names = []
            for person in (issue.assignee, issue.reporter or issue.creator):
                if person:
                    name = person.full_name or person.username
                    if name not in names:
                        names.append(name)
            when = (state.last_viewed_at if tab == "viewed" and state else None) or issue.updated_at
            items.append(
                {
                    "id": issue.id,
                    "issue_key": issue.issue_key,
                    "summary": issue.summary,
                    "issue_type": issue.issue_type.name if issue.issue_type else None,
                    "project_id": issue.project_id,
                    "project_name": issue.project.name,
                    "status": issue.status.name if issue.status else None,
                    "assignee_id": issue.assignee_id,
                    "assignee_name": (issue.assignee.full_name or issue.assignee.username)
                    if issue.assignee
                    else None,
                    "participants": names,
                    "is_starred": bool(state and state.is_starred),
                    "activity_at": when,
                }
            )
        return items

    def _state_for(self, issue: Issue, user: User) -> IssueUserState:
        state = (
            self.db.query(IssueUserState)
            .filter(IssueUserState.issue_id == issue.id, IssueUserState.user_id == user.id)
            .first()
        )
        if not state:
            state = IssueUserState(issue_id=issue.id, user_id=user.id, is_starred=False)
            self.db.add(state)
        return state

    def _visible_issue(self, org_id: UUID, issue_key: str) -> Issue:
        issue = (
            self.db.query(Issue)
            .join(Project, Project.id == Issue.project_id)
            .filter(
                Issue.issue_key == issue_key,
                Issue.deleted_at.is_(None),
                Project.organization_id == org_id,
            )
            .first()
        )
        if not issue:
            raise HTTPException(status_code=404, detail="Issue not found")
        return issue

    def set_star(self, org_id: UUID, user: User, issue_key: str, starred: bool) -> None:
        issue = self._visible_issue(org_id, issue_key)
        self._state_for(issue, user).is_starred = starred
        self.db.commit()

    def mark_viewed(self, org_id: UUID, user: User, issue_key: str) -> None:
        issue = self._visible_issue(org_id, issue_key)
        self._state_for(issue, user).last_viewed_at = datetime.now(timezone.utc)
        self.db.commit()

    # ------------------------------------------------------------------ history
    def _record_history(
        self, issue_id: UUID, user_id: Optional[UUID], field: str, old_value: Optional[str], new_value: Optional[str]
    ) -> None:
        self.history.create(
            {
                "issue_id": issue_id,
                "user_id": user_id,
                "field": field,
                "old_value": old_value,
                "new_value": new_value,
            }
        )

    def get_history(self, issue_key: str):
        issue = self.issues.get_by_key(issue_key)
        if not issue:
            raise HTTPException(status_code=404, detail="Issue not found")
        return self.history.get_multi_by_issue(issue.id)

    def get_comments(self, issue_key: str):
        issue = self.issues.get_by_key(issue_key)
        if not issue:
            raise HTTPException(status_code=404, detail="Issue not found")
        return self.comments.get_multi_by_issue(issue.id)

    def get_worklogs(self, issue_key: str):
        issue = self.issues.get_by_key(issue_key)
        if not issue:
            raise HTTPException(status_code=404, detail="Issue not found")
        return self.worklogs.get_multi_by_issue(issue.id)
