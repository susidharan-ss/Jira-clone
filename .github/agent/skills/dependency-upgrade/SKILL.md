---
name: dependency-upgrade
description: Use when a task upgrades or adds a package. Change as little as possible and verify nothing broke.
---

1. Read the package's release notes for breaking changes between the old and new version.
2. Change one package at a time. Update the lockfile with the repo's own tool, never by hand.
3. Grep for every use of the changed API and update it.
4. Run build, lint and the full test suite. Report any new warnings.
5. Do not add a new dependency when the standard library or an installed package already does the job.
