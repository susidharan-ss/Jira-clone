"""Pytest configuration for TaskFlow backend tests.

Sets the DATABASE_URL to the taskflow_test database BEFORE importing the app,
so the SQLAlchemy engine and all route-local sessions target the test DB.
"""

import os

os.environ["DATABASE_URL"] = "postgresql+psycopg2://taskflow:taskflow@localhost:5432/taskflow_test"
os.environ["ENVIRONMENT"] = "testing"
os.environ["DEBUG"] = "true"

import importlib

import app.core.config as config_module
import app.core.database as database_module

importlib.reload(config_module)
importlib.reload(database_module)

from app.core.database import Base, engine, SessionLocal  # noqa: E402
from app.main import app  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

# Create all tables in the test database.
Base.metadata.create_all(bind=engine)


def _seed_base_roles_and_permissions():
    """Seed the base roles/permissions needed for organization creation to grant
    the creator a membership in the test database."""
    db = SessionLocal()
    try:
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
        perm_objs = {}
        for key, desc, scope in permissions:
            p = db.query(__import__("app.models.permission", fromlist=["Permission"]).Permission).filter_by(key=key).first()
            if not p:
                p = __import__("app.models.permission", fromlist=["Permission"]).Permission(key=key, description=desc, scope=scope)
                db.add(p)
                db.flush()
            perm_objs[key] = p
        db.commit()

        Role = __import__("app.models.role", fromlist=["Role"]).Role
        RolePermission = __import__("app.models.role_permission", fromlist=["RolePermission"]).RolePermission

        sa = db.query(Role).filter_by(name="Super Admin", scope="global").first()
        if not sa:
            sa = Role(name="Super Admin", scope="global", is_system=True)
            db.add(sa)
            db.flush()
        for key, p in perm_objs.items():
            exists = db.query(RolePermission).filter_by(role_id=sa.id, permission_id=p.id).first()
            if not exists:
                db.add(RolePermission(role_id=sa.id, permission_id=p.id))
        db.commit()
    finally:
        db.close()


_seed_base_roles_and_permissions()


def _clean_tables():
    """Remove all rows from every table (test isolation)."""
    db = SessionLocal()
    try:
        for table in reversed(Base.metadata.sorted_tables):
            db.execute(table.delete())
        db.commit()
    finally:
        db.close()


import pytest  # noqa: E402


@pytest.fixture(autouse=True)
def clean_db():
    _clean_tables()
    _seed_base_roles_and_permissions()
    yield
    _clean_tables()


@pytest.fixture
def client():
    return TestClient(app)


@pytest.fixture(autouse=True)
def reset_rate_limiter():
    from app.core.rate_limit import limiter

    limiter.reset()
    yield
    limiter.reset()
