---
name: ui-changes
description: Use when a task changes a screen or component. Reuse existing components and cover every state.
---

1. Find the closest existing screen and reuse its components, spacing, colours and wording. Do not add a new library for something the repo already does.
2. Cover every state: loading, empty, error, success, and long or missing text.
3. Keep it usable: labels on inputs, keyboard focus, readable contrast, buttons that look and act like buttons.
4. Keep data logic out of the view. Follow how the repo separates the two.
5. Run the repo's typecheck, lint and tests. Describe in your summary what a person should see.
