---
name: fix-findings-only
description: Use on every fixer run. Fix the open blocker and major findings and nothing else.
---

1. Read the open findings (pr.json). Work only on `blocker` and `major`.
2. For each one, open the cited file and line and confirm the problem is real. If it is not, do not change code: say why in your final message.
3. Make the smallest change that fixes it. Do not touch code outside the finding.
4. Re-run the manifest's lint and test commands after the fixes.
5. List each finding with how you fixed it or why you did not. Do not force push or rewrite history.
