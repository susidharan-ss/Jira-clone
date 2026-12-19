---
name: test-first-bugfix
description: Use when the task is a bug or wrong behaviour. Reproduce it with a failing test before changing code.
---

1. Reproduce first: write the smallest test (or script, if the repo has no tests) that fails because of the bug.
2. Run it and confirm it fails for the reason the task describes, not for another reason.
3. Fix the cause, not the symptom. Do not special-case the failing input.
4. Run the new test and the surrounding tests. All must pass.
5. Keep the test in the change. Name it after the behaviour, not the ticket.
