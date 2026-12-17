"""Issue comment repository."""

from typing import List
from uuid import UUID

from sqlalchemy.orm import Session

from app.models.issue_comment import IssueComment
from app.repositories.base import BaseRepository


class IssueCommentRepository(BaseRepository[IssueComment]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, IssueComment)

    def get_multi_by_issue(self, issue_id: UUID) -> List[IssueComment]:
        return (
            self.db.query(IssueComment)
            .filter(IssueComment.issue_id == issue_id)
            .order_by(IssueComment.created_at.asc())
            .all()
        )
