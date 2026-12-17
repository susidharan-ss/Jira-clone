"""Sprint repository."""

from datetime import datetime
from typing import List, Optional
from uuid import UUID

from sqlalchemy.orm import Session

from app.models.sprint import Sprint
from app.models.sprint_issue import SprintIssue
from app.repositories.base_crud import BaseCRUDRepository


class SprintRepository(BaseCRUDRepository[Sprint]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, Sprint)

    def get_multi_by_project(self, project_id: UUID) -> List[Sprint]:
        return (
            self.db.query(Sprint)
            .filter(Sprint.project_id == project_id)
            .order_by(Sprint.created_at.desc())
            .all()
        )

    def get_active_by_project(self, project_id: UUID) -> Optional[Sprint]:
        return (
            self.db.query(Sprint)
            .filter(Sprint.project_id == project_id, Sprint.status == "active")
            .first()
        )


class SprintIssueRepository(BaseCRUDRepository[SprintIssue]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, SprintIssue)

    def get_multi_by_sprint(self, sprint_id: UUID) -> List[SprintIssue]:
        return (
            self.db.query(SprintIssue)
            .filter(SprintIssue.sprint_id == sprint_id)
            .order_by(SprintIssue.added_at.asc())
            .all()
        )

    def get_by_sprint_and_issue(
        self, sprint_id: UUID, issue_id: UUID
    ) -> Optional[SprintIssue]:
        return (
            self.db.query(SprintIssue)
            .filter(
                SprintIssue.sprint_id == sprint_id, SprintIssue.issue_id == issue_id
            )
            .first()
        )
