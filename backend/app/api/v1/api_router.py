"""API v1 router - mounts all module routers."""

from fastapi import APIRouter

from app.api.v1 import auth, organizations, roles, users
from app.api.v1 import projects, issues, issue_types, priorities, issue_statuses
from app.api.v1 import boards, sprints

api_router = APIRouter()

api_router.include_router(auth.router)
api_router.include_router(organizations.router)
api_router.include_router(roles.router)
api_router.include_router(users.router)
api_router.include_router(projects.router)
api_router.include_router(issues.router)
api_router.include_router(boards.router)
api_router.include_router(sprints.router)
api_router.include_router(issue_types.router)
api_router.include_router(priorities.router)
api_router.include_router(issue_statuses.router)
