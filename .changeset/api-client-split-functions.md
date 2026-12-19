---
"@fundusstack/api-client": patch
---

`readResourcePage` and `filterQuery` are split into smaller functions, and the internal readers take their request, operation and reader as one argument (07 Code style § 7.9 (1), (6)). The API and its behaviour do not change.
