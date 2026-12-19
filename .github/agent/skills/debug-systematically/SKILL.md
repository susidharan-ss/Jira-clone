---
name: debug-systematically
description: Use when something fails and the cause is not obvious. Find the root cause with evidence before changing code.
---

1. State the expected result and the actual result. Get the exact error text and where it is raised.
2. Reproduce it. Make the failure small and repeatable.
3. Form one hypothesis at a time and test it with a log line, a read of the code, or a minimal run. Do not change several things at once.
4. Fix the root cause. Remove any temporary logging afterwards.
5. Prove the fix: the failing case now passes and nearby cases still do.
