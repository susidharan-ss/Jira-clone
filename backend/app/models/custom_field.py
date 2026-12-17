"""Custom field and custom field value models."""

import uuid
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy import String, ForeignKey, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import BaseModel, TimestampMixin


class CustomField(BaseModel, TimestampMixin):
    __tablename__ = "custom_fields"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    project_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True
    )
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    field_type: Mapped[str] = mapped_column(String(50), nullable=False)  # text/number/date/select/multi_select
    config: Mapped[dict] = mapped_column(JSONB, default=dict, nullable=False)

    project: Mapped["Project"] = relationship()
    values: Mapped[list["CustomFieldValue"]] = relationship(back_populates="field", cascade="all, delete-orphan")


class CustomFieldValue(BaseModel, TimestampMixin):
    __tablename__ = "custom_field_values"
    __table_args__ = (UniqueConstraint("custom_field_id", "issue_id", name="uq_custom_field_values"),)

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    custom_field_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("custom_fields.id", ondelete="CASCADE"), nullable=False, index=True
    )
    issue_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("issues.id", ondelete="CASCADE"), nullable=False, index=True
    )
    value: Mapped[dict] = mapped_column(JSONB, nullable=False)

    field: Mapped["CustomField"] = relationship(back_populates="values")
    issue: Mapped["Issue"] = relationship(back_populates="custom_field_values")
