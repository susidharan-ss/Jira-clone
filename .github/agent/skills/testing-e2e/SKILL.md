---
name: testing-e2e
description: Use when a change affects a whole user flow in the browser. Add or run an end-to-end test for the main path.
---

1. Only add an end-to-end test if the repo already has an e2e setup. If it does not, say so in your summary instead of adding a framework.
2. Test the main user path: the steps a person takes and what they see at the end. Keep it to a few robust tests.
3. Select elements by role, label or test id, not by styling or position. Wait for visible results, never for fixed delays.
4. Create the data a test needs inside the test, and leave nothing behind for the next one.
5. Run it and report the result. If the environment cannot run it, say that plainly.
