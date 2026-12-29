---
name: taskflow-agent-workflow
description: The working rules for an automated agent run on TaskFlow: scope, files that must not change, checks to run, and how to report. Use on every task that arrives through ShipDesk.
---

# Working on a task

- **Scope**: change only what the task needs. No refactors, renames or formatting of untouched code. Prefer a small diff.
- **Off limits**: `.github/`, `.env*`, `frontend/dist`, `node_modules`, and any file that already has uncommitted changes from the owner. Never commit secrets.
- **Git**: do not commit, push, switch branches, stash or reset. The platform does the git work.
- **Find things fast**: `CLAUDE.md` has the layout. Search with Grep/Glob and read line ranges; do not read whole large files or lockfiles.
- **Checks to run yourself**:
  - frontend change: `npm --prefix frontend run lint` and `npm --prefix frontend run build`
  - backend change: `cd backend && python -m pytest -q <the test file you touched>` (needs PostgreSQL on 5432)
- **Tests**: add one for every new endpoint or service behaviour; there is no frontend test suite.
- **Unclear or wrong repo**: change nothing and answer starting with `CLARIFY:` and one question.
- **Never start a dev server** or any process that keeps running.
- **Finish** with a paragraph starting `SUMMARY:` that says what changed, which checks you ran and their result, and any limitation. Report only what you verified.
