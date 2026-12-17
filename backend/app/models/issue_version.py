"""Issue version / release model and fix/affected version links."""

import uuid
from datetime import date
from typing import Optional

from sqlalchemy import String, Text, Date, ForeignKey, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import BaseModel, TimestampMixin


class IssueVersion(BaseModel, TimestampMixin):
    __tablename__ = "issue_versions"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    project_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True
    )
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    start_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    release_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    status: Mapped[str] = mapped_column(String(20), default="unreleased", nullable=False)  # unreleased/released/archived

    project: Mapped["Project"] = relationship()


class FixVersionLink(BaseModel, TimestampMixin):
    __tablename__ = "fix_version_links"
    __table_args__ = (UniqueConstraint("issue_id", "version_id", name="uq_fix_version_links"),)

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    issue_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("issues.id", ondelete="CASCADE"), nullable=False, index=True
    )
    version_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("issue_versions.id", ondelete="CASCADE"), nullable=False, index=True
    )


class AffectedVersionLink(BaseModel, TimestampMixin):
    __tablename__ = "affected_version_links"
    __table_args__ = (UniqueConstraint("issue_id", "version_id", name="uq_affected_version_links"),)

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    issue_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("issues.id", ondelete="CASCADE"), nullable=False, index=True
    )
    version_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("issue_versions.id", ondelete="CASCADE"), nullable=False, index=True
    )

