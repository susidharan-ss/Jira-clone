"""Permission service for RBAC checks."""

from sqlalchemy.orm import Session

from app.models.role import Role
from app.models.role_permission import RolePermission
from app.models.user_role import UserRole
from app.repositories.role import user_role_ids_for_organization


class PermissionService:
    def __init__(self, db: Session) -> None:
        self.db = db

    def user_has_permission(self, user_id, permission_key: str) -> bool:
        role_ids = [r[0] for r in user_role_ids_for_organization(self.db, user_id, None)]
        # NOTE: organization_id=None filters no rows unless we scope. For Phase 1,
        # check any role assignment of the user granting the permission.
        if not role_ids:
            return False
        grant = (
            self.db.query(RolePermission)
            .join(Role, Role.id == RolePermission.role_id)
            .filter(RolePermission.role_id.in_(role_ids))
            .all()
        )
        permission_keys = set()
        for gp in grant:
            perm = (
                self.db.query(__import__("app.models.permission", fromlist=["Permission"]).Permission)
                .filter(__import__("app.models.permission", fromlist=["Permission"]).Permission.id == gp.permission_id)
                .first()
            )
            if perm:
                permission_keys.add(perm.key)
        return permission_key in permission_keys
