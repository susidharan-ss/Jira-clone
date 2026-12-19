---
name: secure-by-default
description: Use on every change that handles input, users, files or secrets. Avoid the common security mistakes.
---

1. Treat all input as untrusted: validate type, size and format; use parameterised queries; escape output.
2. Check permission on the server for every action. Hiding a button is not a check.
3. Never write secrets, tokens or keys into code, logs, tests or error messages. Read them from config.
4. Do not weaken auth, add debug backdoors, or turn off checks to make a test pass.
5. Do not add a dependency unless it is needed and well maintained.
