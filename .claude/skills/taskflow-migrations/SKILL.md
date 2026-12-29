---
name: taskflow-migrations
description: How to change the TaskFlow database schema with Alembic. Use whenever a SQLAlchemy model, column, index or constraint changes.
---

# Database migrations

- Models are in `backend/app/models/` (one file per table). Alembic reads `Base.metadata` from `app.core.database`, and the database URL comes from `settings.DATABASE_URL`.
- Every schema change needs a migration file in `backend/alembic/versions/`. Never edit an existing migration that has been merged; add a new one.
- Create it from `backend/`: `alembic revision --autogenerate -m "short message"`, then open the file and check it. Autogenerate can miss renames and server defaults; fix the `upgrade()` and `downgrade()` by hand.
- Make both `upgrade()` and `downgrade()` work. New non-null columns on existing tables need a `server_default` or a backfill.
- Import any new model in `app/models/__init__.py` so autogenerate and the tests see it.
- Apply with `alembic upgrade head`. The tests create tables straight from the models (`conftest.py`), so a test run does not prove the migration works; run `alembic upgrade head` against a scratch database if you can.
- Reference data (roles, permissions, issue types, priorities, statuses) is created by `backend/scripts/seed.py`, not by migrations.
