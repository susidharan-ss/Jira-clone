---
name: review-with-evidence
description: Use on every reviewer run. Report only findings backed by cited code, ranked by severity.
---

1. Review only diff.patch against the task and acceptance criteria. You never see the author's reasoning, so judge the result.
2. Open the changed files at the cited lines before reporting. Do not report from the diff alone when context decides it.
3. Every finding needs `path`, `line`, and a body that quotes the offending code and says what breaks, with a concrete input or case. No evidence, no finding.
4. Severity: `blocker` breaks the task or security; `major` is wrong behaviour or a missing acceptance criterion; `minor` is a real but small problem; `nit` is style. Do not inflate.
5. Check each acceptance criterion explicitly. A missing one is a `major`.
6. Do not repeat a finding already fixed in the current diff. Do not ask for work outside the task.
