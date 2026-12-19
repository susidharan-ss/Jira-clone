---
name: write-good-tests
description: Use when adding or changing behaviour. Add tests that prove the acceptance criteria and catch regressions.
---

1. Find how the repo tests similar code and copy that style, fixtures and naming.
2. Write one test per acceptance criterion, plus the main failure case (bad input, missing record, no permission).
3. Assert behaviour a user or caller sees, not private implementation details.
4. No sleeps, real network calls, or shared state between tests. Use the repo's existing fakes.
5. Run the tests you wrote and the file around them before you finish.
