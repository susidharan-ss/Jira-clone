"""Sprint model."""

import uuid
from datetime import datetime
from typing import Optional

from sqlalchemy import String, Text, ForeignKey, Integer, DateTime
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import BaseModel, TimestampMixin


class Sprint(BaseModel, TimestampMixin):
    __tablename__ = "sprints"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    project_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True
    )
    board_id: Mapped[Optional[uuid.UUID]] = mapped_column(ForeignKey("boards.id"), nullable=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    goal: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    start_date: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    end_date: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    status: Mapped[str] = mapped_column(String(20), default="planning", nullable=False)  # planning/active/completed/closed
    capacity_hours: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)

    project: Mapped["Project"] = relationship()
    board: Mapped[Optional["Board"]] = relationship()
    issues: Mapped[list["Issue"]] = relationship(back_populates="sprint")
    sprint_issues: Mapped[list["SprintIssue"]] = relationship(back_populates="sprint", cascade="all, delete-orphan")

    def __repr__(self) -> str:
        return f"<Sprint {self.name}>"
