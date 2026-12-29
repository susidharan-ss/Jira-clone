---
name: taskflow-backend
description: Conventions for the TaskFlow FastAPI backend (backend/). Use when adding or changing an endpoint, service, repository, model, schema, migration, or backend test.
---

# TaskFlow backend

Stack: FastAPI, SQLAlchemy 2.0, Alembic, Pydantic, pytest + httpx, PostgreSQL. Code is in `backend/app/`.

## Layering (keep it)
- `api/v1/` thin route handlers under `/api/v1/`. No business logic. Routers are registered in `api/v1/api_router.py`.
- `services/` business logic, one module per domain (auth, board, issue, organization, permission, project, sprint, user).
- `repositories/` data access. Services call repositories; routes call services.
- `models/` SQLAlchemy models, `schemas/` Pydantic request/response models, `core/` config and database, `middleware/` cross-cutting code.
- New behaviour goes in a service and is exposed through a thin route.

## Rules
- A schema change needs an Alembic migration in `backend/alembic/`.
- Pin any new Python dependency in `backend/requirements.txt`; avoid new dependencies.
- Never commit `.env` files or secrets. Do not edit `.github/`.

## Tests
- Tests are in `backend/tests/`, one file per domain (test_auth, test_boards, test_issues, test_organizations, test_projects, test_rbac, test_sprints). Put new tests in the matching file and add one for every new endpoint or service behaviour.
- They need PostgreSQL `taskflow_test` on localhost:5432. Locally: `docker compose up -d postgres`, then `cd backend && python -m pytest -q`.
- `bash backend/scripts/ci_test.sh` is the check command. It uses the running database if there is one.
- The backend has no linter; `lint` only checks that `backend/app` compiles.
