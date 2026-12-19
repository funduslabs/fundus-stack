---
"@fundusstack/approvals": patch
---

`createApprovalRequest` and `recordDecision` check their input in functions of their own, and `snapshotActor` is typed with overloads instead of a type assertion (07 Code style § 7.7 (5), § 7.9). Behaviour does not change.
