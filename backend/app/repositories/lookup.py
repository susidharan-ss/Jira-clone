"""Lookup repositories (issue types, priorities, statuses)."""

from typing import List
from uuid import UUID

from sqlalchemy.orm import Session

from app.models.issue_status import IssueStatus
from app.models.issue_type import IssueType
from app.models.priority import Priority
from app.repositories.base import BaseRepository


class IssueTypeRepository(BaseRepository[IssueType]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, IssueType)

    def get_multi_by_organization(self, organization_id: UUID) -> List[IssueType]:
        return (
            self.db.query(IssueType)
            .filter(IssueType.organization_id == organization_id)
            .all()
        )


class PriorityRepository(BaseRepository[Priority]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, Priority)

    def get_multi_by_organization(self, organization_id: UUID) -> List[Priority]:
        return (
            self.db.query(Priority)
            .filter(Priority.organization_id == organization_id)
            .order_by(Priority.value.asc())
            .all()
        )


class IssueStatusRepository(BaseRepository[IssueStatus]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, IssueStatus)

    def get_multi_by_organization(self, organization_id: UUID) -> List[IssueStatus]:
        return (
            self.db.query(IssueStatus)
            .filter(IssueStatus.organization_id == organization_id)
            .all()
        )
