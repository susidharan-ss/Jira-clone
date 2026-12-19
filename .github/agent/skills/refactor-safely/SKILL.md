---
name: refactor-safely
description: Use when the task is to restructure code without changing behaviour. Keep behaviour identical and prove it.
---

1. Make sure tests cover the behaviour first. If they do not, add tests that pin the current behaviour before moving anything.
2. Work in small steps, running the tests after each. Do not mix a behaviour change into a refactor.
3. Keep public names, signatures and outputs the same unless the task says otherwise. Update every caller you change.
4. Remove dead code only when you can show it is unused (Grep).
5. In your summary, state that behaviour is unchanged and how you checked.
