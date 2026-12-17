"""Role and permission repositories."""

from typing import List, Optional

from sqlalchemy.orm import Session

from app.models.permission import Permission
from app.models.role import Role
from app.models.role_permission import RolePermission
from app.models.user_role import UserRole
from app.repositories.base import BaseRepository


class RoleRepository(BaseRepository[Role]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, Role)

    def get_by_name_and_scope(self, name: str, scope: str) -> Optional[Role]:
        return (
            self.db.query(Role)
            .filter(Role.name == name, Role.scope == scope)
            .first()
        )


class PermissionRepository(BaseRepository[Permission]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, Permission)

    def get_by_key(self, key: str) -> Optional[Permission]:
        return (
            self.db.query(Permission)
            .filter(Permission.key == key)
            .first()
        )


def grant_permissions_to_role(
    db: Session, role_id, permission_keys: List[str]
) -> None:
    # Remove existing grants
    db.query(RolePermission).filter(RolePermission.role_id == role_id).delete()
    for key in permission_keys:
        perm = db.query(Permission).filter(Permission.key == key).first()
        if perm:
            db.add(RolePermission(role_id=role_id, permission_id=perm.id))
    db.commit()


def user_role_ids_for_organization(db: Session, user_id, organization_id):
    return (
        db.query(UserRole.role_id)
        .filter(
            UserRole.user_id == user_id,
            UserRole.organization_id == organization_id,
        )
        .all()
    )
