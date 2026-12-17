"""Issue comment model."""

import uuid
from typing import Optional

from sqlalchemy import Text, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import BaseModel, SoftDeleteMixin, TimestampMixin


class IssueComment(BaseModel, SoftDeleteMixin, TimestampMixin):
    __tablename__ = "issue_comments"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    issue_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("issues.id", ondelete="CASCADE"), nullable=False, index=True
    )
    author_id: Mapped[Optional[uuid.UUID]] = mapped_column(ForeignKey("users.id"), nullable=True)
    body: Mapped[str] = mapped_column(Text, nullable=False)
    body_html: Mapped[Optional[str]] = mapped_column(Text, nullable=True)  # sanitized mention HTML

    issue: Mapped["Issue"] = relationship(back_populates="comments")
    author: Mapped[Optional["User"]] = relationship()

    def __repr__(self) -> str:
        return f"<IssueComment issue={self.issue_id} author={self.author_id}>"


from typing import Optional  # noqa: E402
