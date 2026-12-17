"""Issue model - the core of TaskFlow issue tracking."""

import uuid
from datetime import date
from typing import Optional

from sqlalchemy import String, Text, Integer, Date, ForeignKey, Index
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import BaseModel, SoftDeleteMixin, TimestampMixin


class Issue(BaseModel, SoftDeleteMixin, TimestampMixin):
    __tablename__ = "issues"
    __table_args__ = (
        Index("ix_issues_project_key", "project_id", "issue_key", unique=True),
        Index("ix_issues_status", "status_id"),
        Index("ix_issues_assignee", "assignee_id"),
        Index("ix_issues_sprint", "sprint_id"),
        Index("ix_issues_created", "created_at"),
        Index("ix_issues_due", "due_date"),
    )

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    project_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True
    )
    issue_key: Mapped[str] = mapped_column(String(30), nullable=False, index=True)  # OMP-101
    issue_type_id: Mapped[Optional[uuid.UUID]] = mapped_column(ForeignKey("issue_types.id"), nullable=True)
    status_id: Mapped[Optional[uuid.UUID]] = mapped_column(ForeignKey("issue_statuses.id"), nullable=True)
    priority_id: Mapped[Optional[uuid.UUID]] = mapped_column(ForeignKey("priorities.id"), nullable=True)
    summary: Mapped[str] = mapped_column(String(500), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    reporter_id: Mapped[Optional[uuid.UUID]] = mapped_column(ForeignKey("users.id"), nullable=True)
    assignee_id: Mapped[Optional[uuid.UUID]] = mapped_column(ForeignKey("users.id"), nullable=True)
    creator_id: Mapped[Optional[uuid.UUID]] = mapped_column(ForeignKey("users.id"), nullable=True)

    parent_id: Mapped[Optional[uuid.UUID]] = mapped_column(ForeignKey("issues.id"), nullable=True)  # sub-task
    epic_id: Mapped[Optional[uuid.UUID]] = mapped_column(ForeignKey("epics.id"), nullable=True)
    sprint_id: Mapped[Optional[uuid.UUID]] = mapped_column(ForeignKey("sprints.id"), nullable=True)

    start_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    due_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)

    original_estimate_minutes: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    remaining_estimate_minutes: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    time_spent_minutes: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)  # backlog/board ranking
    is_archived: Mapped[bool] = mapped_column(default=False, nullable=False)

    project: Mapped["Project"] = relationship(back_populates="issues")
    issue_type: Mapped[Optional["IssueType"]] = relationship()
    status: Mapped[Optional["IssueStatus"]] = relationship()
    priority: Mapped[Optional["Priority"]] = relationship()
    reporter: Mapped[Optional["User"]] = relationship(foreign_keys=[reporter_id])
    assignee: Mapped[Optional["User"]] = relationship(foreign_keys=[assignee_id])
    creator: Mapped[Optional["User"]] = relationship(foreign_keys=[creator_id])
    parent: Mapped[Optional["Issue"]] = relationship(remote_side=[id], backref="sub_tasks")
    epic: Mapped[Optional["Epic"]] = relationship(back_populates="issues")
    sprint: Mapped[Optional["Sprint"]] = relationship(back_populates="issues")
    comments: Mapped[list["IssueComment"]] = relationship(back_populates="issue", cascade="all, delete-orphan")
    history: Mapped[list["IssueHistory"]] = relationship(back_populates="issue", cascade="all, delete-orphan")
    worklogs: Mapped[list["IssueWorklog"]] = relationship(back_populates="issue", cascade="all, delete-orphan")
    attachments: Mapped[list["IssueAttachment"]] = relationship(back_populates="issue", cascade="all, delete-orphan")
    watchers: Mapped[list["IssueWatcher"]] = relationship(back_populates="issue", cascade="all, delete-orphan")
    custom_field_values: Mapped[list["CustomFieldValue"]] = relationship(
        back_populates="issue", cascade="all, delete-orphan"
    )

    def __repr__(self) -> str:
        return f"<Issue {self.issue_key}>"
