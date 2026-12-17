"""Board column model (maps a column to an issue status)."""

import uuid
from typing import Optional

from sqlalchemy import String, Integer, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import BaseModel, TimestampMixin


class BoardColumn(BaseModel, TimestampMixin):
    __tablename__ = "board_columns"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    board_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("boards.id", ondelete="CASCADE"), nullable=False, index=True
    )
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    status_id: Mapped[Optional[uuid.UUID]] = mapped_column(ForeignKey("issue_statuses.id"), nullable=True)
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    wip_limit: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)

    board: Mapped["Board"] = relationship(back_populates="columns")
    status: Mapped[Optional["IssueStatus"]] = relationship()

    def __repr__(self) -> str:
        return f"<BoardColumn {self.name}>"
