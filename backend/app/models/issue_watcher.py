"""Issue watcher model."""

import uuid
from sqlalchemy import ForeignKey, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import BaseModel, TimestampMixin


class IssueWatcher(BaseModel, TimestampMixin):
    __tablename__ = "issue_watchers"
    __table_args__ = (UniqueConstraint("issue_id", "user_id", name="uq_issue_watchers"),)

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    issue_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("issues.id", ondelete="CASCADE"), nullable=False, index=True
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )

    issue: Mapped["Issue"] = relationship(back_populates="watchers")
    user: Mapped["User"] = relationship()
