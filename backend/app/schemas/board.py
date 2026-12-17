"""Board schemas."""

from datetime import datetime
from typing import List, Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class BoardBase(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    name: str = Field(min_length=1, max_length=255)
    board_type: str = Field(pattern="^(scrum|kanban)$")
    config: Optional[dict] = None


class BoardCreate(BoardBase):
    project_id: UUID


class BoardUpdate(BaseModel):
    name: Optional[str] = Field(min_length=1, max_length=255, default=None)
    board_type: Optional[str] = Field(pattern="^(scrum|kanban)$", default=None)
    config: Optional[dict] = None


class BoardOut(BoardBase):
    id: UUID
    project_id: UUID
    created_at: datetime
    updated_at: datetime


class BoardColumnBase(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    name: str = Field(min_length=1, max_length=100)
    status_id: Optional[UUID] = None
    position: int = Field(default=0, ge=0)
    wip_limit: Optional[int] = Field(ge=1, default=None)


class BoardColumnCreate(BoardColumnBase):
    pass


class BoardColumnUpdate(BaseModel):
    name: Optional[str] = Field(min_length=1, max_length=100, default=None)
    status_id: Optional[UUID] = None
    position: Optional[int] = Field(ge=0, default=None)
    wip_limit: Optional[int] = Field(ge=1, default=None)


class BoardColumnOut(BoardColumnBase):
    id: UUID
    board_id: UUID
    created_at: datetime
    updated_at: datetime


# Drag-and-drop column reorder persistence
class ColumnReorder(BaseModel):
    column_id: UUID
    position: int


class BoardReorderColumns(BaseModel):
    columns: List[ColumnReorder]
