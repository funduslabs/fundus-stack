---
"@fundusstack/static-server": patch
---

`answerOf` is split into smaller functions, and `startStaticServer` reads its bound address without a type assertion (07 Code style § 7.7 (5), § 7.9 (6)); should the server be bound to no TCP port, it closes and returns `invalid_config` instead of failing on the address.
