"""Issue link model (e.g. blocks, relates, clones)."""

import uuid
from sqlalchemy import String, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import BaseModel, TimestampMixin


class IssueLink(BaseModel, TimestampMixin):
    __tablename__ = "issue_links"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    project_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True
    )
    source_issue_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("issues.id", ondelete="CASCADE"), nullable=False, index=True
    )
    target_issue_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("issues.id", ondelete="CASCADE"), nullable=False, index=True
    )
    link_type: Mapped[str] = mapped_column(String(50), nullable=False)  # blocks/relates/clones

    project: Mapped["Project"] = relationship()
    source_issue: Mapped["Issue"] = relationship(foreign_keys=[source_issue_id])
    target_issue: Mapped["Issue"] = relationship(foreign_keys=[target_issue_id])

    def __repr__(self) -> str:
        return f"<IssueLink {self.source_issue_id}->{self.target_issue_id} ({self.link_type})>"
