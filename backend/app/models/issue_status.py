"""Issue status model."""

import uuid
from typing import Optional

from sqlalchemy import String, Boolean, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import BaseModel, TimestampMixin


class IssueStatus(BaseModel, TimestampMixin):
    __tablename__ = "issue_statuses"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    organization_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True
    )
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    category: Mapped[str] = mapped_column(String(20), nullable=False)  # to_do/in_progress/done
    color: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    is_initial: Mapped[bool] = mapped_column(default=False, nullable=False)
    is_terminal: Mapped[bool] = mapped_column(default=False, nullable=False)
    is_system: Mapped[bool] = mapped_column(default=False, nullable=False)

    organization: Mapped["Organization"] = relationship()

    def __repr__(self) -> str:
        return f"<IssueStatus {self.name}>"


from typing import Optional  # noqa: E402
