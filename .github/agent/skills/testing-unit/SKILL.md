---
name: testing-unit
description: Use when adding or changing logic. Write fast, isolated unit tests for the new behaviour and its edge cases.
---

1. Find the repo's unit test framework and a nearby test to copy (location, naming, setup).
2. Test pure logic directly: normal case, boundaries (empty, zero, max), invalid input, and each branch you added.
3. Replace slow or external parts (database, network, clock, randomness) with the repo's existing fakes. Do not add a mocking library if one is already there.
4. One behaviour per test, a name that reads as a sentence, and no dependence on test order.
5. Run only the new tests first, then the whole file, then the manifest's test command.
