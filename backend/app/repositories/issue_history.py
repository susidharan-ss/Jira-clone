"""Issue history repository."""

from typing import List
from uuid import UUID

from sqlalchemy.orm import Session

from app.models.issue_history import IssueHistory
from app.repositories.base import BaseRepository


class IssueHistoryRepository(BaseRepository[IssueHistory]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, IssueHistory)

    def get_multi_by_issue(self, issue_id: UUID) -> List[IssueHistory]:
        return (
            self.db.query(IssueHistory)
            .filter(IssueHistory.issue_id == issue_id)
            .order_by(IssueHistory.changed_at.desc())
            .all()
        )
