---
"@fundusstack/core": minor
---

Add `attempt(work)` and `attemptSync(work)`: they run work that may throw or reject, such as a call of an external
library or `JSON.parse`, and return its value or what it threw as an `IResult`, so a caller needs no `catch` of its
own (07 Code style § 7.10 (3)).
