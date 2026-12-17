"""RBAC permission dependencies.

Authorization is enforced in the backend; frontend permission hints are never trusted.
"""

from typing import Callable

from fastapi import Depends, HTTPException

from app.core.dependencies import get_current_user, get_db
from app.models.user import User
from app.services.permission import PermissionService
from sqlalchemy.orm import Session


def require_permission(permission_key: str) -> Callable:
    """Return a dependency that requires the current user to hold a permission key.

    The permission is resolved against the user's roles within the relevant
    organization. Route handlers must pass the organization context (e.g. via
    path/query parameters) when checking organization-scoped permissions.
    """

    def checker(
        current_user: User = Depends(get_current_user),
        db: Session = Depends(get_db),
    ) -> User:
        service = PermissionService(db)
        if not service.user_has_permission(current_user.id, permission_key):
            raise HTTPException(
                status_code=403, detail="Insufficient permissions"
            )
        return current_user

    return checker
