"""Workflow, status and transition models."""

import uuid
from sqlalchemy import String, ForeignKey, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import BaseModel, TimestampMixin


class Workflow(BaseModel, TimestampMixin):
    __tablename__ = "workflows"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    organization_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True
    )
    project_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        ForeignKey("projects.id", ondelete="CASCADE"), nullable=True, index=True
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    is_default: Mapped[bool] = mapped_column(default=False, nullable=False)

    statuses: Mapped[list["WorkflowStatus"]] = relationship(back_populates="workflow", cascade="all, delete-orphan")
    transitions: Mapped[list["WorkflowTransition"]] = relationship(back_populates="workflow", cascade="all, delete-orphan")


from typing import Optional  # noqa: E402


class WorkflowStatus(BaseModel, TimestampMixin):
    __tablename__ = "workflow_statuses"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    workflow_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("workflows.id", ondelete="CASCADE"), nullable=False, index=True
    )
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    category: Mapped[str] = mapped_column(String(20), nullable=False)  # to_do/in_progress/done
    is_initial: Mapped[bool] = mapped_column(default=False, nullable=False)
    is_terminal: Mapped[bool] = mapped_column(default=False, nullable=False)

    workflow: Mapped["Workflow"] = relationship(back_populates="statuses")
    transitions_from: Mapped[list["WorkflowTransition"]] = relationship(
        back_populates="from_status", foreign_keys="[WorkflowTransition.from_status_id]"
    )
    transitions_to: Mapped[list["WorkflowTransition"]] = relationship(
        back_populates="to_status", foreign_keys="[WorkflowTransition.to_status_id]"
    )


class WorkflowTransition(BaseModel, TimestampMixin):
    __tablename__ = "workflow_transitions"
    __table_args__ = (UniqueConstraint("from_status_id", "to_status_id", name="uq_workflow_transitions"),)

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    workflow_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("workflows.id", ondelete="CASCADE"), nullable=False, index=True
    )
    from_status_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("workflow_statuses.id", ondelete="CASCADE"), nullable=False, index=True
    )
    to_status_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("workflow_statuses.id", ondelete="CASCADE"), nullable=False, index=True
    )
    name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)

    workflow: Mapped["Workflow"] = relationship(back_populates="transitions")
    from_status: Mapped["WorkflowStatus"] = relationship(foreign_keys=[from_status_id])
    to_status: Mapped["WorkflowStatus"] = relationship(foreign_keys=[to_status_id])
