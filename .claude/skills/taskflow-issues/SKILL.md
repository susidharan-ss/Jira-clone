---
name: taskflow-issues
description: The issue domain in TaskFlow: keys, statuses, transitions, comments, worklogs, history, stars and recent views, plus the issue screens. Use when changing issue behaviour or the issue pages.
---

# Issues

## Backend
- Routes are in `backend/app/api/v1/issues.py` (list, backlog, reorder, detail, update, delete, transition, comments, worklogs, history, star, view, assigned-count). Creating an issue is `POST /projects/{project_id}/issues` in `projects.py`.
- Issues are addressed by **issue key** such as `OMP-12` (project key plus a per-project counter kept on the project). Use the key in routes, not the id.
- Logic is in `services/issue.py`; data access in `repositories/issue.py`, `issue_comment.py`, `issue_history.py`, `issue_worklog.py`.
- A status change goes through `POST /issues/{key}/transition`, and the API rejects a transition to the current status. Changes to fields are recorded in issue history.
- Issue types, priorities and statuses are per-organization lookup data created by `scripts/seed.py`; list endpoints are `/issue-types`, `/priorities`, `/issue-statuses`.
- Per-user state (starred, recently viewed) lives in the `issue_user_state` model.

## Frontend
- `pages/HomePage.tsx` lists issues in tabs (worked on, assigned to me, starred, viewed, recommended). `pages/IssuePage.tsx` is the detail screen, built from `components/issue/` (`Activity`, `StatusMenu`, `ResourceView`, `useResource`).
- `components/layout/CreateIssueDialog.tsx` creates issues; it needs at least one space (project), and shows a note when the user has none.
- API calls for issues are in `lib/api.ts` (`getIssues`, `getIssue`, `createIssue`, `transitionIssue`, comments, worklogs, history, star/unstar). Add new ones there.
