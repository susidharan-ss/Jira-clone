"""Board model (scrum/kanban)."""

import uuid
from typing import Optional

from sqlalchemy import String, Text, ForeignKey
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import BaseModel, TimestampMixin


class Board(BaseModel, TimestampMixin):
    __tablename__ = "boards"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    project_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    board_type: Mapped[str] = mapped_column(String(20), nullable=False)  # scrum/kanban
    config: Mapped[dict] = mapped_column(JSONB, default=dict, nullable=False)  # columns, WIP, swimlanes

    project: Mapped["Project"] = relationship(back_populates="boards")
    columns: Mapped[list["BoardColumn"]] = relationship(back_populates="board", cascade="all, delete-orphan")
    sprints: Mapped[list["Sprint"]] = relationship(back_populates="board", cascade="all, delete-orphan")

    def __repr__(self) -> str:
        return f"<Board {self.name}>"
