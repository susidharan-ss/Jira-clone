---
stack: python-fastapi + react-vite
runtime_image: none
setup: pip install -r backend/requirements.txt && npm --prefix frontend ci
lint: python -m compileall -q backend/app && npm --prefix frontend run lint
test: bash backend/scripts/ci_test.sh
build: npm --prefix frontend run build
test_paths: ["backend/"]
build_paths: ["frontend/"]
default_branch: main
protected_paths:
  - ".github/"
  - ".env*"
related_repos: []
---

# TaskFlow (Jira clone)

FastAPI backend (`backend/`) and a React + TypeScript + Vite + Tailwind + shadcn/ui frontend (`frontend/`). Design notes are in `docs/` (read `docs/SYSTEM_ARCHITECTURE.md` first).

## Backend layout (`backend/app/`)
- `api/v1/` thin route handlers under `/api/v1/`. No business logic here.
- `services/` business logic, one module per domain (auth, board, issue, organization, permission, project, sprint, user).
- `repositories/` data access over SQLAlchemy 2.0. Services call repositories, routes call services.
- `models/` SQLAlchemy models. `schemas/` Pydantic models. `core/` config and database. `middleware/` cross-cutting concerns.
- Schema changes need an Alembic migration in `backend/alembic/`.

## Conventions
- Follow the existing layering and naming. Add new behaviour in a service, expose it through a thin route.
- Pin any new Python dependency in `backend/requirements.txt`. Do not add dependencies that are not needed.
- Frontend components live in `frontend/src/components`; shared UI primitives are shadcn components in `components/ui`.
- Never commit `.env` files or secrets.

## Tests
- Backend tests are pytest + httpx in `backend/tests/` and use a real PostgreSQL database `taskflow_test`. Add a test for every new endpoint or service behaviour, in the file for that domain.
- `bash backend/scripts/ci_test.sh` starts PostgreSQL on a CI runner when none is running, then runs `pytest -q`. Locally, start `docker compose up -d postgres` and run `cd backend && python -m pytest -q`.
- There is no frontend test suite yet. `lint` and `build` are the frontend checks. The backend has no linter yet, so `lint` only checks that it compiles.

## Do not touch
- `.github/` and `.env*` (protected in the header). Do not edit `frontend/dist` or `node_modules`.
