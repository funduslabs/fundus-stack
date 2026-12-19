---
"@fundusstack/authz": patch
---

`composeSchema`, `readRelationships` and `schemaFragmentProblemOf` are split into smaller functions, and `parseSpiceDbJson` has no type assertion (07 Code style § 7.7 (5), § 7.9). The composed schema and the behaviour do not change.
