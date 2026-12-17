# TaskFlow - Implementation Plan

## Strategy

Implement in 9 phases. At the end of each phase: run frontend, run backend, apply migrations, execute relevant tests, fix errors, update PROGRESS.md, document completed features, list pending tasks. Do not mark a feature complete unless it works end-to-end.

## Phase 1 - Foundation (current)
- Repository setup, Docker Compose (postgres, redis, backend, frontend, celery).
- FastAPI app structure, SQLAlchemy 2.0, Alembic, Pydantic schemas.
- Core models: organizations, users, user_sessions, roles, permissions, role_permissions, user_roles, teams, team_members.
- Authentication: register, login, logout, refresh token rotation, password hashing (Argon2/bcrypt), JWT.
- Password reset: forgot/reset, email verification.
- User management: profile, avatar, change password, preferences, activate/deactivate.
- Organization management: create, update, settings, invite members, remove members, assign roles, teams, user directory, org-level permissions, org activity.
- RBAC enforced in backend on all protected endpoints.
- Tests: auth, authorization, user CRUD, org CRUD, RBAC.

## Phase 2 - Projects and Issues
- Projects: create, edit, archive, delete, settings, members, roles, lead, key, description, category, avatar, permissions, activity. Unique project key.
- Issue types, priorities, statuses (default workflow seeds).
- Issue CRUD: create, edit, delete, clone, move, assign, change status/priority, comments, attachments, watchers, work logs, links, sub-tags, history.
- Issue detail view with inline editing. Issue key navigation (OMP-101).
- Activity history recorded for all important changes.
- Tests: project CRUD, issue CRUD, issue key generation, workflow transitions, comments, attachments.

## Phase 3 - Boards, Backlog, Sprints
- Boards: CRUD, configuration, columns, column-status mapping, WIP limits, permissions.
- Scrum board: cards, drag-and-drop status transition with backend validation, optimistic UI + rollback, assignee avatars, priority/type indicators, quick create, board filters, swimlanes, card field config.
- Backlog: issue list, epic panel, epic/story grouping, drag-and-drop ranking, create/edit, assign to epics, move into/out of sprints, estimation, priority ordering, filters, pagination/virtualization.
- Sprint management: create, edit, delete, start, complete, name/goal/dates/capacity, planning, progress, velocity, incomplete issue handling, one active sprint per board rule, historical records.
- Tests: board operations, backlog ranking, sprint lifecycle, dnd persistence.

## Phase 4 - Epics, Roadmaps, Workflows
- Epics: CRUD, description, color, dates, progress, status, completion tracking, stories under epics.
- Roadmap/timeline view: epic-story-task-subtask hierarchy, drag-and-drop scheduling.
- Workflow engine: custom statuses, transitions, transition permissions, required fields, validators, conditions, actions. No arbitrary status moves. Workflow history.

## Phase 5 - Search and Filtering
- Basic and advanced search by all issue fields.
- JQL-inspired parser: `project = OMP AND status = "In Progress" ORDER BY priority DESC`.
- Translate validated expressions to safe SQLAlchemy queries (no raw SQL from user input).
- Saved filters, favourite filters, recent searches, filter sharing, pagination, sorting, column customization, CSV export.

## Phase 6 - Dashboards, Reports, Time Tracking
- Dashboard system with widgets: assigned to me, created by me, recently updated, open/overdue, sprint progress, burndown, velocity, issue stats, priority/status distribution, project progress, team workload, resolution time.
- Reports: burndown, burnup, velocity, sprint, cumulative flow, control chart, created vs resolved, resolution time, workload, epic progress. All from real DB data.
- Time tracking: original/remaining estimate, time spent, work logs, work-log comments/dates, user-wise work logs, time tracking reports.

## Phase 7 - Notifications, Attachments, Releases, Calendar
- Notifications: in-app + email, events (assigned, mentioned, commented, status/priority changed, sprint started/completed, due approaching, overdue, invitation), notification centre, read/unread, mark all read, preferences, email templates, background processing.
- Attachments: type/size validation, secure storage, private URLs, authorization on download, previews.
- Releases/versions: create, edit, release, archive, description, dates, associated issues, progress, reports.
- Calendar: issue calendar, due dates, sprint dates, release dates, timeline, epic scheduling, date filtering, drag-and-drop scheduling.

## Phase 8 - Administration, Audit, Security
- Administration: users, groups, roles, permission schemes, project permissions, issue types, priorities, statuses, workflows, custom fields, notification schemes, issue security schemes, global settings.
- Audit logs: login/logout, user creation, role changes, project creation, issue edits, status transitions, permission changes, sprint ops, workflow mods, attachment ops. Immutable for normal users.
- Security hardening: rate limiting, secure headers, CSRF, CORS, file validation, secrets via env.

## Phase 9 - Testing, Optimization, Delivery
- Complete unit/integration/e2e test suite (Playwright: register/login, org, project, invite, issue, assign, board move, sprint start/complete, reports).
- Performance optimization.
- Docker Compose final, env example, seed scripts, setup guide, deployment guide, admin creation instructions, feature checklist.

## Success Definition

- Production-oriented, fully functional Jira-inspired platform.
- Every visible button performs its backend-backed action.
- No static mock data in production logic.
- All critical tests pass.
- Run locally via documented commands.