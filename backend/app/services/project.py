"""Project service."""

from fastapi import HTTPException
from sqlalchemy.orm import Session
from uuid import UUID

from app.models.organization import Organization
from app.models.project import Project
from app.models.user import User
from app.models.project_member import ProjectMember
from app.models.user_role import UserRole
from app.repositories.project import ProjectRepository, ProjectMemberRepository
from app.schemas.project import ProjectCreate, ProjectUpdate


class ProjectService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.projects = ProjectRepository(db)
        self.members = ProjectMemberRepository(db)

    def create(self, org: Organization, owner: User, project_in: ProjectCreate) -> Project:
        if self.projects.get_by_key(org.id, project_in.key):
            raise HTTPException(status_code=400, detail="Project key already exists in this organization")
        project = self.projects.create(
            {
                "organization_id": org.id,
                "name": project_in.name,
                "key": project_in.key,
                "description": project_in.description,
                "project_type": project_in.project_type,
                "lead_id": owner.id,
                "category": project_in.category,
            }
        )
        # Add the creator as a project member
        self.members.create(
            {
                "project_id": project.id,
                "user_id": owner.id,
            }
        )
        self.db.commit()
        return project

    def get(self, project_id: UUID) -> Project | None:
        return self.projects.get(project_id)

    def get_multi_by_organization(self, organization_id: UUID, skip: int = 0, limit: int = 100):
        return self.projects.get_multi_by_organization(organization_id, skip, limit)

    def update(self, project: Project, project_in: ProjectUpdate) -> Project:
        data = project_in.model_dump(exclude_unset=True)
        return self.projects.update(project, data)

    def archive(self, project: Project) -> Project:
        project.is_archived = True
        self.db.add(project)
        self.db.commit()
        self.db.refresh(project)
        return project

    def add_member(self, project: Project, user_id: UUID, role_id: UUID | None) -> ProjectMember:
        if self.members.get_by_project_and_user(project.id, user_id):
            raise HTTPException(status_code=400, detail="User is already a member of this project")
        member = self.members.create(
            {"project_id": project.id, "user_id": user_id, "role_id": role_id}
        )
        self.db.commit()
        return member
