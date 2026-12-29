---
"@fundusstack/service-platform": minor
"@fundusstack/platform-sdk": minor
---

`GET /api/platform/v1/organization/demo-mode` and `demoMode.get()` say when a demo was handed over (`handedOverAt`) and how many real
people ever got an account in it (`peopleCount`). The time never changes and the number never falls. Both are absent when they are not
known, as for every demo that was handed over before this version.
