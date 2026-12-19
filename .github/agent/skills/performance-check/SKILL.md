---
name: performance-check
description: Use when a task is about speed, or when a change loops over data or queries a database. Avoid obvious slowness.
---

1. Measure or reason before changing: find the slow part (a query, a loop, a large render) instead of guessing.
2. Look for the common causes: queries inside loops, missing indexes, loading everything instead of a page, repeated work that can be cached, large unneeded payloads.
3. Fix the biggest one first. Keep the code readable.
4. Page or limit any list that can grow.
5. Report what you measured before and after. Do not claim a speedup you did not measure.
