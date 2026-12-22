---
"@fundusstack/events-server": minor
---

`createOutboxDispatcher` takes `isRelationshipTargetReady`: while it returns `false`, relationship changes stay queued without using up an attempt, and events are delivered. The outbox has `lockQueuedRelationships`, for a transaction that queues relationship changes derived from rows it reads.
