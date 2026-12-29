---
name: taskflow-testing
description: How backend tests are written and run in TaskFlow (pytest, real PostgreSQL, TestClient). Use when adding or fixing a backend test.
---

# Backend testing

- Tests live in `backend/tests/`, one file per domain: test_auth, test_boards, test_issues, test_organizations, test_projects, test_rbac, test_sprints. Add to the matching file.
- They use a **real PostgreSQL** database `taskflow_test` on localhost:5432. `conftest.py` points `DATABASE_URL` at it before the app is imported, creates the tables, seeds base roles and permissions, and empties the tables before every test (`clean_db`, autouse). Do not mock the database.
- Use the `client` fixture (FastAPI `TestClient`). Call endpoints under `/api/v1/...`.
- Tests build their own data through the API. Follow the helper pattern in `test_issues.py`: register a user, log in, create an organization, then a project, and pass `{"Authorization": f"Bearer {token}"}`.
- The signup and recovery rate limiters are reset between tests (`reset_rate_limiter`), so tests do not affect each other.
- Run locally: `docker compose up -d postgres`, then `cd backend && python -m pytest -q`. Run one file while working: `python -m pytest -q tests/test_issues.py`.
- The repo check command is `bash backend/scripts/ci_test.sh`. It needs PostgreSQL reachable on port 5432 or it exits with a message.
- Every new endpoint or service behaviour gets a test. There is no frontend test suite; frontend changes are checked by `lint` and `build`.
