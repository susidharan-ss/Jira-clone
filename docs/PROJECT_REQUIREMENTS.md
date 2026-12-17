# TaskFlow - Project Requirements

## 1. Overview

TaskFlow is an enterprise-level project management platform inspired by Atlassian Jira Software. It is a fully functional application (not a static UI prototype) with frontend, backend, database, authentication, authorization, workflows, issue tracking, sprint management, agile boards, reports, notifications, and administration.

The application maintains its own original branding ("TaskFlow"), design assets, and implementation. It does not copy Atlassian's proprietary source code, logos, or protected assets.

## 2. Technology Stack

### Frontend
- React 18 with TypeScript
- Vite (build tool/dev server)
- React Router (client-side routing)
- Tailwind CSS (styling)
- shadcn/ui (component primitives)
- TanStack Query (API state management)
- Zustand (global client state)
- React Hook Form (forms)
- Zod (schema validation)
- @dnd-kit (drag-and-drop)
- Recharts (charts/reports)
- Socket.IO client (real-time updates)

### Backend
- Python 3.12
- FastAPI
- SQLAlchemy 2.0
- Pydantic v2
- Alembic (database migrations)
- PostgreSQL (primary database)
- Redis (caching, background coordination, temporary data)
- Celery (background task system)
- JWT (access tokens + refresh token rotation)

### DevOps / Tooling
- Docker & Docker Compose
- Environment-based configuration
- Swagger/OpenAPI documentation (FastAPI auto-generated)
- Pytest (backend tests)
- Vitest + React Testing Library (frontend tests)
- Playwright (end-to-end tests)

## 3. Application Modules (20)

| Module | Name |
|--------|------|
| 1 | Authentication and User Management |
| 2 | Organization and Workspace Management |
| 3 | Project Management |
| 4 | Issue Management |
| 5 | Issue Search and Filtering (JQL-inspired) |
| 6 | Scrum Board |
| 7 | Backlog Management |
| 8 | Sprint Management |
| 9 | Kanban Board |
| 10 | Epics and Roadmaps |
| 11 | Workflow Management |
| 12 | Comments, Attachments and Collaboration |
| 13 | Notifications |
| 14 | Reports and Dashboards |
| 15 | Calendar and Timeline |
| 16 | Release and Version Management |
| 17 | Time Tracking |
| 18 | Administration |
| 19 | Audit Logs |
| 20 | Global Navigation and User Experience |

## 4. Core Functional Requirements

- User registration, login, logout, forgot/reset password, email verification.
- JWT access tokens (short-lived) and refresh tokens with rotation/revocation.
- Roles: Super Admin, Organization Admin, Project Admin, Project Manager, Developer, Tester/QA, Viewer, Custom roles.
- Role-Based Access Control enforced in the backend on every protected endpoint.
- Organizations contain multiple projects.
- Project types: Scrum, Kanban, General business. Unique project key per project (e.g. OMP). Issues get unique sequential keys (OMP-101).
- Issue types: Epic, Story, Task, Bug, Sub-task, Improvement, Custom.
- Issue fields: key, summary, description, type, status, priority, assignee, reporter, creator, labels, components, fix/affected versions, dates, estimates, work logs, sprint, epic, parent, links, watchers, attachments, comments, history.
- Priorities: Highest, High, Medium, Low, Lowest.
- Default workflow: Open, To Do, In Progress, In Review, Testing, Done, Reopened. All status transitions validated by backend workflow engine.
- Scrum board with drag-and-drop, column/status mapping, WIP limits, swimlanes.
- Kanban board with custom columns, WIP limits, cycle-time reporting.
- Backlog with epic grouping, drag-and-drop ranking, sprint assignment.
- Sprint lifecycle: create, edit, delete, start, complete, capacity, velocity, incomplete issue handling.
- Saved filters, JQL-inspired query parser, pagination, sorting, CSV export.
- Dashboards with widgets computing real database metrics.
- Reports: burndown, burnup, velocity, sprint, cumulative flow, control chart, created vs resolved, resolution time, workload, epic progress.
- In-app + email notifications with preferences and read/unread status.
- Releases/versions management.
- Time tracking: original/remaining estimate, time spent, work logs.
- Administration area: users, groups, roles, permission schemes, custom fields, notification schemes, issue security schemes, global settings.
- Immutable audit logs for normal users.
- Responsive layout, collapsible sidebar, breadcrumbs, global search, quick-create, theme support, loading/empty/error states, toasts, confirmation dialogs, keyboard accessibility.

## 5. Non-Functional Requirements

- Security: Argon2/bcrypt password hashing, short-lived access tokens, refresh token rotation, secure cookies, CSRF protection, CORS, rate limiting, SQL injection protection (ORM parameterization), XSS protection, file upload validation, secure headers, secrets via environment variables.
- Authorization on every protected backend endpoint; never trust client-supplied IDs/claims.
- Database: normalized PostgreSQL schema, PK/FK constraints, unique constraints, indexes, cascading, created/updated timestamps, soft deletes where appropriate, JSONB only for flexible configuration.
- No hardcoded credentials; no static mock data in production logic; seed data for development only.
- Testing: unit, integration, and end-to-end tests for all critical paths.
- Run locally via documented commands (Docker Compose).

## 6. Out of Scope

- Mobile applications (native).
- Atlassian/Jira data import or integration.
- Atlassian logos, brand assets, or source code.
- Third-party SSO beyond email/password authentication in Phase 1 (can be extended later).
- On-premise Active Directory / LDAP.

## 7. Acceptance Criteria

- Application runs locally via Docker Compose with documented commands.
- Super admin account can be created via seed script.
- Every visible button performs its intended backend-backed action.
- All Phase 1-9 features work end-to-end with passing tests.
- API documented via Swagger/OpenAPI at `/docs`.
- ER diagram and architecture documentation provided.