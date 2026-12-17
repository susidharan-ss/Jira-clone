"""Issue repository."""

from typing import Optional, List
from uuid import UUID

from sqlalchemy.orm import Session

from app.models.issue import Issue
from app.repositories.base import BaseRepository


class IssueRepository(BaseRepository[Issue]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, Issue)

    def get_by_key(self, issue_key: str) -> Optional[Issue]:
        return (
            self.db.query(Issue)
            .filter(Issue.issue_key == issue_key, Issue.deleted_at.is_(None))
            .first()
        )

    def get_multi_by_project(
        self, project_id: UUID, skip: int = 0, limit: int = 100
    ) -> List[Issue]:
        return (
            self.db.query(Issue)
            .filter(Issue.project_id == project_id, Issue.deleted_at.is_(None))
            .offset(skip)
            .limit(limit)
            .all()
        )

    def get_by_id(self, issue_id: UUID) -> Optional[Issue]:
        return (
            self.db.query(Issue)
            .filter(Issue.id == issue_id, Issue.deleted_at.is_(None))
            .first()
        )

    def get_multi_by_project_not_in_sprint(
        self, project_id: UUID
    ) -> List[Issue]:
        return (
            self.db.query(Issue)
            .filter(
                Issue.project_id == project_id,
                Issue.sprint_id.is_(None),
                Issue.deleted_at.is_(None),
            )
            .order_by(Issue.position.asc(), Issue.created_at.asc())
            .all()
        )

    def next_issue_number(self, project_id: UUID) -> int:
        row = (
            self.db.query(Issue)
            .filter(Issue.project_id == project_id, Issue.deleted_at.is_(None))
            .order_by(Issue.id.desc())
            .first()
        )
        # In a real system this would be a project-level counter; here we derive from
        # the numeric suffix of the latest issue key.
        if row and row.issue_key and "-" in row.issue_key:
            try:
                return int(row.issue_key.split("-")[-1]) + 1
            except ValueError:
                return 1
        return 1
