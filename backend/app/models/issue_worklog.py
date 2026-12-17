"""Issue work log (time tracking) model."""

import uuid
from datetime import datetime
from typing import Optional

from sqlalchemy import Integer, Text, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import BaseModel, TimestampMixin


class IssueWorklog(BaseModel, TimestampMixin):
    __tablename__ = "issue_worklogs"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    issue_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("issues.id", ondelete="CASCADE"), nullable=False, index=True
    )
    user_id: Mapped[Optional[uuid.UUID]] = mapped_column(ForeignKey("users.id"), nullable=True)
    time_spent_minutes: Mapped[int] = mapped_column(Integer, nullable=False)
    comment: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    started_at: Mapped[datetime] = mapped_column(nullable=False)

    issue: Mapped["Issue"] = relationship(back_populates="worklogs")
    user: Mapped[Optional["User"]] = relationship()

    def __repr__(self) -> str:
        return f"<IssueWorklog issue={self.issue_id} minutes={self.time_spent_minutes}>"
