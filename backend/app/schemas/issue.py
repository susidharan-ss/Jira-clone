"""Issue schemas."""

from datetime import date, datetime
from typing import List, Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class IssueBase(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    summary: str = Field(min_length=1, max_length=500)
    description: Optional[str] = None
    issue_type_id: Optional[UUID] = None
    status_id: Optional[UUID] = None
    priority_id: Optional[UUID] = None
    assignee_id: Optional[UUID] = None
    reporter_id: Optional[UUID] = None
    epic_id: Optional[UUID] = None
    sprint_id: Optional[UUID] = None
    parent_id: Optional[UUID] = None
    start_date: Optional[date] = None
    due_date: Optional[date] = None
    original_estimate_minutes: Optional[int] = Field(ge=0, default=None)
    remaining_estimate_minutes: Optional[int] = Field(ge=0, default=None)


class IssueCreate(IssueBase):
    pass


class IssueUpdate(BaseModel):
    summary: Optional[str] = Field(min_length=1, max_length=500, default=None)
    description: Optional[str] = None
    issue_type_id: Optional[UUID] = None
    status_id: Optional[UUID] = None
    priority_id: Optional[UUID] = None
    assignee_id: Optional[UUID] = None
    reporter_id: Optional[UUID] = None
    epic_id: Optional[UUID] = None
    sprint_id: Optional[UUID] = None
    parent_id: Optional[UUID] = None
    start_date: Optional[date] = None
    due_date: Optional[date] = None
    original_estimate_minutes: Optional[int] = Field(ge=0, default=None)
    remaining_estimate_minutes: Optional[int] = Field(ge=0, default=None)


class IssueOut(IssueBase):
    id: UUID
    project_id: UUID
    issue_key: str
    creator_id: Optional[UUID] = None
    time_spent_minutes: int
    position: int
    is_archived: bool
    created_at: datetime
    updated_at: datetime


class IssueTransition(BaseModel):
    status_id: UUID
    comment: Optional[str] = None


class IssueCommentCreate(BaseModel):
    body: str = Field(min_length=1)


class IssueCommentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    issue_id: UUID
    author_id: Optional[UUID] = None
    body: str
    body_html: Optional[str] = None
    created_at: datetime
    updated_at: datetime


class IssueWorklogCreate(BaseModel):
    time_spent_minutes: int = Field(ge=1)
    comment: Optional[str] = None
    started_at: Optional[datetime] = None


class IssueWorklogOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    issue_id: UUID
    user_id: Optional[UUID] = None
    time_spent_minutes: int
    comment: Optional[str] = None
    started_at: datetime
    created_at: datetime


class IssueHistoryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    issue_id: UUID
    user_id: Optional[UUID] = None
    field: str
    old_value: Optional[str] = None
    new_value: Optional[str] = None
    changed_at: datetime


class IssueListItem(BaseModel):
    """Compact issue row for the home screen / search."""

    id: UUID
    issue_key: str
    summary: str
    issue_type: Optional[str] = None
    project_id: UUID
    project_name: str
    status: Optional[str] = None
    assignee_id: Optional[UUID] = None
    assignee_name: Optional[str] = None
    participants: List[str] = []
    is_starred: bool = False
    activity_at: datetime
