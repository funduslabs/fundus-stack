---
"@fundusstack/events-server": patch
---

`createOutboxDispatcher`, `defineOutbox` and `applyQueuedTenantRelationships` are split into smaller functions, and the two type assertions are gone (07 Code style § 7.7 (5), § 7.9 (1)). `platformEventTarget` now refuses an event whose `data` is no object itself instead of leaving that to the SDK; such a message fails as before. The API does not change.
