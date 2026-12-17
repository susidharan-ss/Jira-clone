"""Sprint service."""

from datetime import datetime, timezone
from typing import List, Optional
from uuid import UUID

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models.issue import Issue
from app.models.project import Project
from app.models.sprint import Sprint
from app.models.sprint_issue import SprintIssue
from app.repositories.sprint import SprintRepository, SprintIssueRepository
from app.schemas.sprint import SprintCreate, SprintIssueAdd, SprintUpdate


class SprintService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.sprints = SprintRepository(db)
        self.sprint_issues = SprintIssueRepository(db)

    # ------------------------------------------------------------------ create
    def create(self, project: Project, sprint_in: SprintCreate) -> Sprint:
        # Only one active sprint per project.
        if sprint_in.status == "active":
            active = self.sprints.get_active_by_project(project.id)
            if active:
                raise HTTPException(
                    status_code=400,
                    detail="Project already has an active sprint",
                )
        sprint = self.sprints.create(
            {
                "project_id": project.id,
                "board_id": sprint_in.board_id,
                "name": sprint_in.name,
                "goal": sprint_in.goal,
                "start_date": sprint_in.start_date,
                "end_date": sprint_in.end_date,
                "status": sprint_in.status,
                "capacity_hours": sprint_in.capacity_hours,
            }
        )
        self.db.commit()
        self.db.refresh(sprint)
        return sprint

    # ------------------------------------------------------------------ read
    def get(self, sprint_id: UUID) -> Sprint | None:
        return self.sprints.get(sprint_id)

    def get_multi_by_project(self, project_id: UUID) -> List[Sprint]:
        return self.sprints.get_multi_by_project(project_id)

    def get_active_by_project(self, project_id: UUID) -> Optional[Sprint]:
        return self.sprints.get_active_by_project(project_id)

    # ------------------------------------------------------------------ update
    def update(self, sprint: Sprint, sprint_in: SprintUpdate) -> Sprint:
        data = sprint_in.model_dump(exclude_unset=True)
        if "status" in data and data["status"] == "active":
            active = self.sprints.get_active_by_project(sprint.project_id)
            if active and active.id != sprint.id:
                raise HTTPException(
                    status_code=400,
                    detail="Project already has an active sprint",
                )
        return self.sprints.update(sprint, data)

    # ------------------------------------------------------------------ lifecycle
    def start(self, sprint_id: UUID) -> Sprint:
        sprint = self.sprints.get(sprint_id)
        if not sprint:
            raise HTTPException(status_code=404, detail="Sprint not found")
        active = self.sprints.get_active_by_project(sprint.project_id)
        if active and active.id != sprint.id:
            raise HTTPException(
                status_code=400, detail="Project already has an active sprint"
            )
        sprint.status = "active"
        sprint.start_date = datetime.now(timezone.utc)
        self.db.add(sprint)
        self.db.commit()
        self.db.refresh(sprint)
        return sprint

    def complete(self, sprint_id: UUID) -> Sprint:
        sprint = self.sprints.get(sprint_id)
        if not sprint:
            raise HTTPException(status_code=404, detail="Sprint not found")
        sprint.status = "completed"
        sprint.end_date = datetime.now(timezone.utc)
        self.db.add(sprint)
        self.db.commit()
        self.db.refresh(sprint)
        return sprint

    # ------------------------------------------------------------------ sprint issues
    def add_issue(self, sprint_id: UUID, payload: SprintIssueAdd) -> SprintIssue:
        sprint = self.sprints.get(sprint_id)
        if not sprint:
            raise HTTPException(status_code=404, detail="Sprint not found")
        issue = (
            self.db.query(Issue)
            .filter(Issue.id == payload.issue_id, Issue.deleted_at.is_(None))
            .first()
        )
        if not issue:
            raise HTTPException(status_code=404, detail="Issue not found")
        if issue.project_id != sprint.project_id:
            raise HTTPException(
                status_code=400,
                detail="Issue does not belong to the sprint's project",
            )
        existing = self.sprint_issues.get_by_sprint_and_issue(sprint_id, payload.issue_id)
        if existing:
            raise HTTPException(
                status_code=400, detail="Issue is already in this sprint"
            )
        link = self.sprint_issues.create(
            {"sprint_id": sprint_id, "issue_id": payload.issue_id}
        )
        issue.sprint_id = sprint_id
        self.db.add(issue)
        self.db.commit()
        self.db.refresh(link)
        return link

    def remove_issue(self, sprint_id: UUID, issue_id: UUID) -> None:
        sprint = self.sprints.get(sprint_id)
        if not sprint:
            raise HTTPException(status_code=404, detail="Sprint not found")
        link = self.sprint_issues.get_by_sprint_and_issue(sprint_id, issue_id)
        if not link:
            raise HTTPException(status_code=404, detail="Issue is not in this sprint")
        issue = (
            self.db.query(Issue).filter(Issue.id == issue_id).first()
        )
        if issue and issue.sprint_id == sprint_id:
            issue.sprint_id = None
            self.db.add(issue)
        self.sprint_issues.delete(link)
        self.db.commit()

    def get_issues(self, sprint_id: UUID) -> List[Issue]:
        sprint = self.sprints.get(sprint_id)
        if not sprint:
            raise HTTPException(status_code=404, detail="Sprint not found")
        return (
            self.db.query(Issue)
            .filter(Issue.sprint_id == sprint_id, Issue.deleted_at.is_(None))
            .order_by(Issue.position.asc(), Issue.created_at.asc())
            .all()
        )
