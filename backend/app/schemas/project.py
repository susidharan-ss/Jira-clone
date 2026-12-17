"""Project schemas."""

from datetime import datetime
from typing import List, Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class ProjectBase(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    name: str = Field(min_length=1, max_length=255)
    key: str = Field(min_length=2, max_length=20, pattern="^[A-Z][A-Z0-9]*$")
    description: Optional[str] = None
    project_type: str = Field(pattern="^(scrum|kanban|business)$")
    category: Optional[str] = None


class ProjectCreate(ProjectBase):
    pass


class ProjectUpdate(BaseModel):
    name: Optional[str] = Field(min_length=1, max_length=255, default=None)
    key: Optional[str] = Field(min_length=2, max_length=20, pattern="^[A-Z][A-Z0-9]*$", default=None)
    description: Optional[str] = None
    project_type: Optional[str] = Field(pattern="^(scrum|kanban|business)$", default=None)
    category: Optional[str] = None
    lead_id: Optional[UUID] = None
    is_archived: Optional[bool] = None


class ProjectOut(ProjectBase):
    id: UUID
    organization_id: UUID
    lead_id: Optional[UUID] = None
    avatar_url: Optional[str] = None
    is_archived: bool
    created_at: datetime
    updated_at: datetime


class ProjectMemberOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    project_id: UUID
    user_id: UUID
    user_email: str
    user_username: str
    role_id: Optional[UUID] = None
    role_name: Optional[str] = None
    created_at: datetime


class ProjectMemberAdd(BaseModel):
    user_id: UUID
    role_id: Optional[UUID] = None
