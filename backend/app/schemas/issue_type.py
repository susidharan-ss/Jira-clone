"""Issue type / priority / status schemas."""

from datetime import datetime
from typing import Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class IssueTypeBase(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    name: str = Field(min_length=1, max_length=100)
    description: Optional[str] = None
    color: Optional[str] = None


class IssueTypeCreate(IssueTypeBase):
    pass


class IssueTypeOut(IssueTypeBase):
    id: UUID
    organization_id: UUID
    is_system: bool
    created_at: datetime


class PriorityBase(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    name: str = Field(min_length=1, max_length=50)
    value: int
    color: Optional[str] = None


class PriorityCreate(PriorityBase):
    pass


class PriorityOut(PriorityBase):
    id: UUID
    organization_id: UUID
    is_system: bool
    created_at: datetime


class IssueStatusBase(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    name: str = Field(min_length=1, max_length=100)
    category: str = Field(pattern="^(to_do|in_progress|done)$")
    color: Optional[str] = None
    is_initial: bool = False
    is_terminal: bool = False


class IssueStatusCreate(IssueStatusBase):
    pass


class IssueStatusOut(IssueStatusBase):
    id: UUID
    organization_id: UUID
    is_system: bool
    created_at: datetime
