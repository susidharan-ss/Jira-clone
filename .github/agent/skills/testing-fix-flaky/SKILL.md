---
name: testing-fix-flaky
description: Use when a test fails intermittently or only in CI. Find the real cause instead of retrying or deleting it.
---

1. Run the test several times, alone and with its file, to confirm it is flaky and see how it fails.
2. Look for the usual causes: timing and sleeps, shared state or order dependence, real clock, randomness, network, leftover data.
3. Fix the cause: wait on a condition, isolate state, fix the clock or seed, or fake the outside call.
4. Do not add blind retries, raise timeouts to hide the problem, skip the test, or weaken its assertion.
5. Run it many times after the fix and report how many.
