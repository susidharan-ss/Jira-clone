"""Role and permission schemas."""

from datetime import datetime
from typing import List, Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class PermissionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    key: str
    description: Optional[str] = None
    scope: str


class RoleBase(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    scope: str = Field(pattern="^(global|project)$")
    is_system: bool = False


class RoleCreate(RoleBase):
    permission_keys: List[str] = []


class RoleUpdate(BaseModel):
    name: Optional[str] = Field(min_length=1, max_length=100, default=None)
    scope: Optional[str] = Field(pattern="^(global|project)$", default=None)
    is_system: Optional[bool] = None


class RoleOut(RoleBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    created_at: datetime
    permissions: List[PermissionOut] = []


class RolePermissionUpdate(BaseModel):
    permission_keys: List[str]
