"""Role and permission routes."""

from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from uuid import UUID

from app.api.v1.deps import CurrentUser, DbSession
from app.core.database import SessionLocal
from app.models.permission import Permission
from app.models.role import Role
from app.models.role_permission import RolePermission
from app.schemas.role import (
    PermissionOut,
    RoleCreate,
    RoleOut,
    RoleUpdate,
    RolePermissionUpdate,
)
from app.services.permission import PermissionService

router = APIRouter(prefix="/roles", tags=["roles"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def _serialize_role(role: Role) -> dict:
    # The RoleOut schema expects `permissions` as a list of PermissionOut
    # (i.e. Permission objects), but the role.permissions relationship yields
    # RolePermission association rows. Build a plain dict so pydantic can
    # serialize each permission's id/key/description/scope without touching
    # the ORM relationship collection.
    return {
        "id": role.id,
        "name": role.name,
        "scope": role.scope,
        "is_system": role.is_system,
        "created_at": role.created_at,
        "permissions": [
            {
                "id": rp.permission.id,
                "key": rp.permission.key,
                "description": rp.permission.description,
                "scope": rp.permission.scope,
            }
            for rp in role.permissions
        ],
    }


@router.get("", response_model=List[RoleOut])
def list_roles(db: Session = Depends(get_db)):
    return [_serialize_role(role) for role in db.query(Role).all()]


@router.post("", response_model=RoleOut, status_code=201)
def create_role(
    payload: RoleCreate,
    db: Session = Depends(get_db),
    current_user: CurrentUser = None,
):
    service = PermissionService(db)
    # Simple create; authorization enforced at admin level in later phases.
    role = Role(name=payload.name, scope=payload.scope, is_system=payload.is_system)
    db.add(role)
    db.commit()
    db.refresh(role)
    if payload.permission_keys:
        from app.repositories.role import grant_permissions_to_role

        grant_permissions_to_role(db, role.id, payload.permission_keys)
    db.refresh(role)
    return _serialize_role(role)


@router.get("/permissions", response_model=List[PermissionOut])
def list_permissions(db: Session = Depends(get_db)):
    return db.query(Permission).all()


@router.get("/{role_id}", response_model=RoleOut)
def get_role(role_id: UUID, db: Session = Depends(get_db)):
    role = db.query(Role).filter(Role.id == role_id).first()
    if not role:
        raise HTTPException(status_code=404, detail="Role not found")
    return _serialize_role(role)


@router.patch("/{role_id}/permissions", response_model=RoleOut)
def update_role_permissions(
    role_id: UUID,
    payload: RolePermissionUpdate,
    db: Session = Depends(get_db),
):
    role = db.query(Role).filter(Role.id == role_id).first()
    if not role:
        raise HTTPException(status_code=404, detail="Role not found")
    from app.repositories.role import grant_permissions_to_role

    grant_permissions_to_role(db, role.id, payload.permission_keys)
    db.refresh(role)
    return _serialize_role(role)
