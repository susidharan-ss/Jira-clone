---
name: testing-coverage-gaps
description: Use when asked to improve tests or before finishing a large change. Find untested behaviour that matters and cover it.
---

1. Use the repo's coverage command if it has one. Otherwise read the changed code and list its branches and error paths.
2. Rank gaps by risk: permissions, money or data loss, validation, state changes first; getters and plain wiring last.
3. Add tests for the highest-risk gaps. Do not chase a percentage with tests that assert nothing.
4. Confirm each new test would fail if the code it covers were broken.
5. Report what is still untested and why.
