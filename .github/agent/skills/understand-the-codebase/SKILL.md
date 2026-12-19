---
name: understand-the-codebase
description: Use before touching an unfamiliar area. Build a quick map of structure, patterns and entry points so changes fit in.
---

1. Read CLAUDE.md and the README. Note the stack, commands and conventions.
2. List the top-level folders. Find the entry point for the feature (route, page, command) with Grep.
3. Read one existing feature that is closest to the task, end to end: data model, logic, interface, tests.
4. Note the patterns to follow: naming, error handling, validation, how data is fetched and shown.
5. Only then plan the change. If the task needs something the repo has no pattern for, keep it as small and plain as possible.
