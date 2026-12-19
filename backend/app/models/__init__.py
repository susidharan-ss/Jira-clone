"""TaskFlow domain models.

Importing all model modules here ensures SQLAlchemy can resolve string
forward references across relationship declarations.
"""

from app.models.board import Board  # noqa: F401
from app.models.board_column import BoardColumn  # noqa: F401
from app.models.component import Component, IssueComponent  # noqa: F401
from app.models.custom_field import CustomField, CustomFieldValue  # noqa: F401
from app.models.epic import Epic  # noqa: F401
from app.models.issue import Issue  # noqa: F401
from app.models.issue_attachment import IssueAttachment  # noqa: F401
from app.models.issue_comment import IssueComment  # noqa: F401
from app.models.issue_history import IssueHistory  # noqa: F401
from app.models.issue_label import IssueLabel, IssueLabelLink  # noqa: F401
from app.models.issue_link import IssueLink  # noqa: F401
from app.models.issue_status import IssueStatus  # noqa: F401
from app.models.issue_type import IssueType  # noqa: F401
from app.models.issue_user_state import IssueUserState  # noqa: F401
from app.models.issue_version import (  # noqa: F401
    AffectedVersionLink,
    FixVersionLink,
    IssueVersion,
)
from app.models.issue_worklog import IssueWorklog  # noqa: F401
from app.models.issue_watcher import IssueWatcher  # noqa: F401
from app.models.organization import Organization  # noqa: F401
from app.models.password_reset_token import PasswordResetToken  # noqa: F401
from app.models.permission import Permission  # noqa: F401
from app.models.priority import Priority  # noqa: F401
from app.models.project import Project  # noqa: F401
from app.models.project_member import ProjectMember  # noqa: F401
from app.models.role import Role  # noqa: F401
from app.models.role_permission import RolePermission  # noqa: F401
from app.models.sprint import Sprint  # noqa: F401
from app.models.sprint_issue import SprintIssue  # noqa: F401
from app.models.team import Team  # noqa: F401
from app.models.team_member import TeamMember  # noqa: F401
from app.models.user import User  # noqa: F401
from app.models.user_role import UserRole  # noqa: F401
from app.models.user_session import UserSession  # noqa: F401

__all__ = [
    "Board",
    "BoardColumn",
    "Component",
    "IssueComponent",
    "CustomField",
    "CustomFieldValue",
    "Epic",
    "Issue",
    "IssueAttachment",
    "IssueComment",
    "IssueHistory",
    "IssueLabel",
    "IssueLabelLink",
    "IssueLink",
    "IssueStatus",
    "IssueType",
    "IssueUserState",
    "IssueVersion",
    "IssueWorklog",
    "IssueWatcher",
    "Organization",
    "PasswordResetToken",
    "Permission",
    "Priority",
    "Project",
    "ProjectMember",
    "Role",
    "RolePermission",
    "Sprint",
    "SprintIssue",
    "Team",
    "TeamMember",
    "User",
    "UserRole",
    "UserSession",
]
