"""Seed script: creates default roles, permissions, issue types, priorities, and statuses.

Run:  python scripts/seed.py   (from the backend directory, with .env configured)
"""

import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.core.database import SessionLocal, engine
from app.core.config import settings
from app.models.permission import Permission
from app.models.role import Role
from app.models.issue_type import IssueType
from app.models.priority import Priority
from app.models.issue_status import IssueStatus
from app.models.user import User
from app.models.user_role import UserRole
from app.models.organization import Organization

db = SessionLocal()


def get_or_create(model, **kwargs):
    instance = db.query(model).filter_by(**kwargs).first()
    if instance:
        return instance
    instance = model(**kwargs)
    db.add(instance)
    db.commit()
    db.refresh(instance)
    return instance


def seed():
    # Default global permissions
    permissions = [
        ("project:create", "Create projects", "global"),
        ("project:edit", "Edit projects", "global"),
        ("project:delete", "Delete projects", "global"),
        ("issue:create", "Create issues", "project"),
        ("issue:edit", "Edit issues", "project"),
        ("issue:delete", "Delete issues", "project"),
        ("issue:transition", "Transition issue status", "project"),
        ("issue:comment", "Comment on issues", "project"),
        ("user:manage", "Manage users", "global"),
    ]
    for key, desc, scope in permissions:
        get_or_create(Permission, key=key, description=desc, scope=scope)

    # Default global roles
    role_data = [
        ("Super Admin", "global", False),
        ("Organization Admin", "global", False),
        ("Project Admin", "project", False),
        ("Project Manager", "project", False),
        ("Developer", "project", False),
        ("Tester / QA", "project", False),
        ("Viewer", "project", False),
    ]
    roles = {}
    for name, scope, system in role_data:
        roles[name] = get_or_create(Role, name=name, scope=scope, is_system=system)

    # Grant all permissions to Super Admin
    super_admin = roles["Super Admin"]
    all_perms = db.query(Permission).all()
    from app.models.role_permission import RolePermission
    for p in all_perms:
        exists = db.query(RolePermission).filter_by(role_id=super_admin.id, permission_id=p.id).first()
        if not exists:
            db.add(RolePermission(role_id=super_admin.id, permission_id=p.id))
    db.commit()

    print("Roles and permissions seeded.")

    # Seed default issue types, priorities, statuses per organization
    orgs = db.query(Organization).all()
    for org in orgs:
        # Issue types
        for name in ["Epic", "Story", "Task", "Bug", "Sub-task", "Improvement"]:
            get_or_create(IssueType, organization_id=org.id, name=name)
        # Priorities
        for name, value in [("Highest", 5), ("High", 4), ("Medium", 3), ("Low", 2), ("Lowest", 1)]:
            get_or_create(Priority, organization_id=org.id, name=name, value=value)
        # Statuses
        for name, category, initial, terminal in [
            ("Open", "to_do", True, False),
            ("To Do", "to_do", False, False),
            ("In Progress", "in_progress", False, False),
            ("In Review", "in_progress", False, False),
            ("Testing", "in_progress", False, False),
            ("Done", "done", False, True),
            ("Reopened", "to_do", False, False),
        ]:
            get_or_create(
                IssueStatus,
                organization_id=org.id,
                name=name,
                category=category,
                is_initial=initial,
                is_terminal=terminal,
            )
    db.commit()
    print("Issue types, priorities, statuses seeded for all organizations.")


if __name__ == "__main__":
    seed()
    print("Seed complete.")
