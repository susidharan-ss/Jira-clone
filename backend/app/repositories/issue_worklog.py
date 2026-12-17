"""Issue worklog repository."""

from typing import List
from uuid import UUID

from sqlalchemy.orm import Session

from app.models.issue_worklog import IssueWorklog
from app.repositories.base import BaseRepository


class IssueWorklogRepository(BaseRepository[IssueWorklog]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, IssueWorklog)

    def get_multi_by_issue(self, issue_id: UUID) -> List[IssueWorklog]:
        return (
            self.db.query(IssueWorklog)
            .filter(IssueWorklog.issue_id == issue_id)
            .order_by(IssueWorklog.started_at.desc())
            .all()
        )
