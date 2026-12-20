---
"@fundusstack/service-platform": minor
"@fundusstack/platform-sdk": minor
---

`GET /auth/local-modules/{id}` returns one local module of the signed-in user with the `ETag` that a change or a
deletion needs, and `localModules.get(id)` of the platform SDK reads it. Before, only a write returned the `ETag`, so a
local module could not be switched off or removed after the page was loaded again.
