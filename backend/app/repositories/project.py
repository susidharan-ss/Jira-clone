"""Project repository."""

from typing import Optional, List
from uuid import UUID

from sqlalchemy.orm import Session

from app.models.project import Project
from app.models.project_member import ProjectMember
from app.repositories.base import BaseRepository


class ProjectRepository(BaseRepository[Project]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, Project)

    def get_by_key(self, organization_id: UUID, key: str) -> Optional[Project]:
        return (
            self.db.query(Project)
            .filter(
                Project.organization_id == organization_id,
                Project.key == key,
                Project.deleted_at.is_(None),
            )
            .first()
        )

    def get_multi_by_organization(
        self, organization_id: UUID, skip: int = 0, limit: int = 100
    ) -> List[Project]:
        return (
            self.db.query(Project)
            .filter(Project.organization_id == organization_id, Project.deleted_at.is_(None))
            .offset(skip)
            .limit(limit)
            .all()
        )


class ProjectMemberRepository(BaseRepository[ProjectMember]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, ProjectMember)

    def get_multi_by_project(self, project_id: UUID) -> List[ProjectMember]:
        return (
            self.db.query(ProjectMember)
            .filter(ProjectMember.project_id == project_id)
            .all()
        )

    def get_by_project_and_user(self, project_id: UUID, user_id: UUID) -> Optional[ProjectMember]:
        return (
            self.db.query(ProjectMember)
            .filter(ProjectMember.project_id == project_id, ProjectMember.user_id == user_id)
            .first()
        )
