---
name: verify-before-done
description: Use before finishing an author or fixer run. Check the work against the acceptance criteria and the repo's own lint and tests.
---

1. Re-read the task's acceptance criteria and tick each one against the real files, not from memory.
2. Run `git diff` and confirm it contains only what the task asked for. Revert anything else.
3. For behaviour you added or changed, add or update a test when the repo has a test setup. Prefer a test that fails without your change.
4. Run the manifest's lint and test commands. Fix failures you caused. If a failure is not yours, say so in your final message.
5. Remove debug output, commented-out code and stray files. Never add secrets or tokens.
6. Finish with a short summary: what changed, how you checked it, anything you could not verify.
