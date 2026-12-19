---
name: small-focused-diffs
description: Use on every author and fixer run. Keep the change minimal, readable and easy to review.
---

1. Do exactly what the task says and no more. Note unrelated problems in your summary instead of fixing them.
2. Do not reformat or rename code you did not need to change.
3. Prefer editing existing code over adding files. Prefer the standard library and what is already installed.
4. Name things clearly. Comment why, not what. No leftover debug output or commented-out code.
5. If the task is too big for one reviewable change, do the smallest complete slice and say what remains.
