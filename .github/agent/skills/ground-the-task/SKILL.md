---
name: ground-the-task
description: Use first on every author run. Locate what the task names in the repo, confirm it exists, and write a short plan before editing anything.
---

1. Read the repo's CLAUDE.md and any spec or docs it points to for the area you will touch.
2. Find every file, symbol or text the task names (Grep, Glob). Do not assume names or paths.
3. If something the task names does not exist, or the request is ambiguous, STOP. Make no edits and answer with one line:
   `NOT_FOUND: <what you looked for and where>` or `CLARIFY: <the one question>`.
4. Otherwise write `plan.md` in the workspace root: files to change, the change in one line each, and the acceptance criteria as a checklist. Keep it under 20 lines.
5. Match the existing code's patterns, naming and structure. Reuse helpers that already exist before writing new ones.
6. Change only what the task needs. No refactors, no formatting sweeps, no unrelated fixes.
