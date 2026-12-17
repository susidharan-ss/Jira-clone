"""Sprint schemas."""

from datetime import datetime
from typing import List, Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class SprintBase(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    name: str = Field(min_length=1, max_length=255)
    goal: Optional[str] = None
    board_id: Optional[UUID] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    status: str = Field(
        pattern="^(planning|active|completed|closed)$", default="planning"
    )
    capacity_hours: Optional[int] = Field(ge=0, default=None)


class SprintCreate(SprintBase):
    project_id: UUID


class SprintUpdate(BaseModel):
    name: Optional[str] = Field(min_length=1, max_length=255, default=None)
    goal: Optional[str] = None
    board_id: Optional[UUID] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    status: Optional[str] = Field(
        pattern="^(planning|active|completed|closed)$", default=None
    )
    capacity_hours: Optional[int] = Field(ge=0, default=None)


class SprintOut(SprintBase):
    id: UUID
    project_id: UUID
    created_at: datetime
    updated_at: datetime


class SprintIssueAdd(BaseModel):
    issue_id: UUID


class SprintIssueOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    sprint_id: UUID
    issue_id: UUID
    added_at: datetime


# Drag-and-drop issue reorder persistence (backlog / board)
class IssueReorder(BaseModel):
    issue_id: UUID
    position: int = Field(ge=0)
    status_id: Optional[UUID] = None
    sprint_id: Optional[UUID] = None


class IssueReorderBatch(BaseModel):
    updates: List[IssueReorder]
