"""Organization service."""

from uuid import UUID

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models.organization import Organization
from app.models.user import User
from app.models.user_role import UserRole
from app.models.issue_type import IssueType
from app.models.priority import Priority
from app.models.issue_status import IssueStatus
from app.repositories.organization import OrganizationRepository
from app.repositories.role import RoleRepository
from app.schemas.organization import (
    OrganizationCreate,
    OrganizationUpdate,
    MemberInvite,
)


DEFAULT_ISSUE_TYPES = ["Epic", "Story", "Task", "Bug", "Sub-task", "Improvement"]
DEFAULT_PRIORITIES = [
    ("Highest", 5),
    ("High", 4),
    ("Medium", 3),
    ("Low", 2),
    ("Lowest", 1),
]
DEFAULT_STATUSES = [
    ("Open", "to_do", True, False),
    ("To Do", "to_do", False, False),
    ("In Progress", "in_progress", False, False),
    ("In Review", "in_progress", False, False),
    ("Testing", "in_progress", False, False),
    ("Done", "done", False, True),
    ("Reopened", "to_do", False, False),
]


class OrganizationService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.orgs = OrganizationRepository(db)
        self.roles = RoleRepository(db)

    def create(self, org_in: OrganizationCreate, owner: User) -> Organization:
        org = self.orgs.create(
            {
                "name": org_in.name,
                "slug": org_in.slug,
                "description": org_in.description,
            }
        )
        # Grant the creator the Super Admin role within the organization.
        super_admin = self.roles.get_by_name_and_scope("Super Admin", "global")
        if super_admin:
            self.db.add(
                UserRole(
                    user_id=owner.id,
                    role_id=super_admin.id,
                    organization_id=org.id,
                )
            )
        # Seed default issue types, priorities, and statuses for the new org.
        for name in DEFAULT_ISSUE_TYPES:
            self.db.add(IssueType(organization_id=org.id, name=name))
        for name, value in DEFAULT_PRIORITIES:
            self.db.add(Priority(organization_id=org.id, name=name, value=value))
        for name, category, initial, terminal in DEFAULT_STATUSES:
            self.db.add(
                IssueStatus(
                    organization_id=org.id,
                    name=name,
                    category=category,
                    is_initial=initial,
                    is_terminal=terminal,
                )
            )
        self.db.commit()
        self.db.refresh(org)
        return org

    def get(self, org_id: UUID) -> Organization | None:
        return self.orgs.get(org_id)

    def get_by_slug(self, slug: str) -> Organization | None:
        return self.orgs.get_by_slug(slug)

    def update(self, org: Organization, org_in: OrganizationUpdate) -> Organization:
        data = org_in.model_dump(exclude_unset=True)
        return self.orgs.update(org, data)

    def invite_member(self, org_id: UUID, invite: MemberInvite, inviter: User):
        role = (
            self.db.query(__import__("app.models.role", fromlist=["Role"]).Role)
            .filter(__import__("app.models.role", fromlist=["Role"]).id == invite.role_id)
            .first()
        )
        if not role:
            raise HTTPException(status_code=400, detail="Invalid role")
        return {
            "organization_id": str(org_id),
            "email": invite.email,
            "role_id": str(invite.role_id),
        }
