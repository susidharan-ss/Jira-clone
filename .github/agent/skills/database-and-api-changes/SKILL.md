---
name: database-and-api-changes
description: Use when a task changes stored data, a schema, or an API contract. Keep migrations safe and clients working.
---

1. If the repo uses migrations, add one; never edit an applied migration. Keep each migration small and reversible when the tool supports it.
2. Prefer additive changes: new nullable column or default first, backfill, then tighten. Do not drop or rename in the same step as the code that stops using it.
3. Validate input at the API boundary. Return clear errors with the right status codes.
4. Check who calls the changed endpoint or type (Grep) and update them in the same change.
5. Add tests for the new fields, the validation errors, and a record created before the change.
