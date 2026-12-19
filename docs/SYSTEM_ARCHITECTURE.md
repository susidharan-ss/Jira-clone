# TaskFlow - System Architecture

## 1. Architecture Style

TaskFlow follows a **clean, modular, layered architecture** with clear separation of concerns:

- **Presentation layer**: React + TypeScript SPA (Vite), consuming REST APIs and WebSocket events.
- **API layer**: FastAPI (Python), REST under `/api/v1/`, auto-generated OpenAPI docs.
- **Application layer**: service layer containing business logic; route handlers are thin.
- **Data access layer**: repository pattern over SQLAlchemy 2.0 ORM.
- **Domain layer**: SQLAlchemy models + Pydantic schemas.
- **Infrastructure**: PostgreSQL, Redis, Celery worker, Docker Compose.

Cross-cutting concerns (auth, permissions, logging, error handling, pagination, audit) are implemented as middleware/dependencies and shared modules.

## 2. High-Level Component Diagram (text)

```
+----------------+      HTTPS/WSS      +---------------------+      SQL        +---------------+
|   Frontend     | <------------------> |   FastAPI Backend   | <-------------> | PostgreSQL    |
|  (React SPA)   |      /api/v1/        |  (API + services)   |                 |   (primary)   |
+----------------+                      +---------------------+                 +---------------+
                                              |  ^
                                              |  | Redis (cache/broker)
                                              v  |
                                         +---------------------+
                                         |   Redis + Celery    |
                                         |  (background jobs)  |
                                         +---------------------+
```

## 3. Backend Module Structure

```
backend/
  app/
    main.py                 # FastAPI app, middleware, routers, lifespan
    core/
      config.py             # Pydantic Settings, env-based config
      security.py           # password hashing, JWT, refresh tokens
      database.py           # SQLAlchemy engine, session, base
      dependencies.py       # FastAPI dependencies (db, current_user)
      permissions.py        # RBAC permission checks
      logging.py            # structured logging
    api/
      v1/
        api_router.py       # mounts all module routers
        deps.py             # per-route dependencies
        auth.py             # login, register, logout, refresh, password reset
        users.py            # user profile, preferences, avatar
        organizations.py    # CRUD, members, invites, roles
        projects.py         # project CRUD, members, settings
        issues.py           # issue CRUD, transitions, links, watchers
        issue_comments.py   # comments CRUD, mentions
        attachments.py      # upload/download, secure storage
        issue_worklogs.py   # time tracking work logs
        issue_history.py    # activity history
        boards.py           # scrum/kanban board CRUD, columns
        backlog.py          # backlog issues, ranking, epics
        sprints.py          # sprint CRUD, start/complete
        epics.py            # epic CRUD, progress
        workflows.py        # statuses, transitions, validators
        filters.py          # saved filters, JQL parser/search
        dashboards.py       # dashboards, widgets
        reports.py          # report calculations
        notifications.py    # notifications, preferences
        releases.py         # versions/releases
        admin.py            # administration endpoints
    models/                 # SQLAlchemy 2.0 models (organized by domain)
    schemas/                # Pydantic v2 request/response schemas
    repositories/           # data access per domain
    services/               # business logic per domain
    integrations/           # email, storage adapters
    tasks/                  # Celery tasks
    middleware/             # request logging, error handling, audit
  alembic/
    versions/               # migration scripts
    env.py
  tests/
    unit/, integration/
  requirements.txt
  Dockerfile
```

## 4. Frontend Module Structure

```
frontend/
  src/
    app/                    # app entry, router, providers
    components/
      common/               # buttons, inputs, badges, avatars, modals
      layout/               # sidebar, navbar, breadcrumbs, page shells
      forms/                # reusable form fields
      issues/               # issue cards, detail panels, forms
      boards/               # board, column, swimlane, dnd components
      charts/               # Recharts wrapper widgets
    features/
      auth/                 # login, register, reset, profile
      organizations/
      projects/
      issues/
      boards/
      backlog/
      sprints/
      epics/
      workflows/
      filters/
      dashboards/
      reports/
      notifications/
      administration/
    hooks/                  # custom React hooks
    services/               # API client (axios/fetch) per domain
    stores/                 # Zustand stores
    types/                  # TypeScript types (shared with API shapes)
    utils/                  # helpers, validators, date utils
    routes/                 # route definitions + permission guards
    styles/                 # Tailwind globals, design tokens
```

## 5. Data Flow

1. Client dispatches action (TanStack Query mutation or direct service call).
2. FastAPI route receives request; dependencies resolve DB session and current user from JWT.
3. Permission dependency checks RBAC; returns 403 if unauthorized.
4. Route delegates to service; service uses repository within a SQLAlchemy transaction.
5. Service mutates relational tables; creates audit log record.
6. Route returns Pydantic-validated response.
7. Client updates cache optimistically (where safe), refetches on success, rolls back on error.
8. Celery task (background) sends email/push notification; Socket.IO emits real-time event to subscribed clients.

## 6. Authentication & Authorization Flow

- Login validates credentials (Argon2-hashed passwords), issues short-lived access token + refresh token.
- Refresh tokens stored hashed in DB with rotation: each refresh mints a new pair and revokes the old.
- Access token = JWT with `sub` (user id), `org_id`, `roles`, `permissions`, exp.
- Every protected route verifies JWT, loads user, checks organization/project/issue-level permissions.
- Authorization is enforced in the backend; frontend only hints UI visibility.

## 7. Real-Time Updates

- Socket.IO client connects to backend namespace `/events`.
- Server joins clients to rooms keyed by organization/project/issue.
- On issue status change, comment, assignment, etc., server emits to relevant room.
- Frontend listens and refetches/invalidates TanStack Query queries.

## 8. Background Jobs (Celery + Redis)

- Password reset / email verification emails.
- Notification digest and email delivery.
- Report generation (heavy aggregations).
- Attachment processing (virus scan placeholder, thumbnail generation placeholder).
- Scheduled: due-date approaching, overdue checks.

## 9. Security Boundaries

- Passwords hashed with Argon2 (passlib[bcrypt] fallback).
- Access tokens short-lived (15 min); refresh tokens rotated and revocable.
- HttpOnly, Secure, SameSite=strict cookies for refresh token where applicable.
- CORS restricted to configured origins.
- Rate limiting on auth endpoints.
- File upload: type/size validation, storage outside web root, authorization-checked download, signed/private URLs only.
- SQLAlchemy ORM parameterization prevents SQL injection.
- JQL parser translates to ORM filters — no raw SQL from user input.
- Secrets via environment variables only.

## 10. Deployment

- Docker Compose orchestrates: backend, frontend (nginx), PostgreSQL, Redis, Celery worker, Celery beat.
- Environment-based configuration via `.env` files.
- Migrations run on startup (Alembic) or via CLI.
- Seed script creates super admin + default data for development.
## Sign-up (`POST /api/v1/auth/signup`)

- Body: `{email, password}` (unknown fields rejected). Email is trimmed and lower-cased. Password: 10-72 bytes, letters and digits, not in `core/common_passwords.py`.
- **Decision: no account enumeration.** The endpoint returns the same `202 {message}` whether the email is new or already registered, so the UI shows a neutral message and goes to login. The password is hashed (bcrypt) on both paths to keep timing similar. There is no email-sending yet, so a user who re-registers gets no signal other than logging in.
- Uniqueness is enforced by a `lower(email)` unique index (migration `e1f2a3b4c5d6`; it aborts if existing data has case-only duplicates) and by `IntegrityError` handling.
- Username is auto-generated (`<local-part>_<random>`) because the column is required.
- Rate limit: in-process sliding window per IP and per email (`SIGNUP_RATE_LIMIT_*` settings), 429 + `Retry-After`. Per process only; use Redis for multiple workers. Per-email limiting lets someone briefly block a victim's sign-up.
- Body limit: 4 KB (`SIGNUP_MAX_BODY_BYTES`); 413 if larger, 411 if no Content-Length.
- Validation errors (422) return only `loc` and `msg`, never the submitted input.
- `/auth/register` is unchanged and still returns tokens.
