"""Issue label and issue-label link models."""

import uuid
from typing import Optional

from sqlalchemy import String, ForeignKey, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import BaseModel, TimestampMixin


class IssueLabel(BaseModel, TimestampMixin):
    __tablename__ = "issue_labels"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    project_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True
    )
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    color: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)

    project: Mapped["Project"] = relationship()


class IssueLabelLink(BaseModel, TimestampMixin):
    __tablename__ = "issue_label_links"
    __table_args__ = (UniqueConstraint("label_id", "issue_id", name="uq_issue_label_links"),)

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    label_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("issue_labels.id", ondelete="CASCADE"), nullable=False, index=True
    )
    issue_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("issues.id", ondelete="CASCADE"), nullable=False, index=True
    )

    label: Mapped["IssueLabel"] = relationship()
