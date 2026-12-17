---
"@fundusstack/events-server": minor
---

Add `reserveQueuedRelationships` to the outbox: at the end of the transaction that queued them, it keeps the tenant's
relationship changes from the dispatcher's batches for one minute, so `applyQueuedRelationships` right after the commit
applies them itself instead of waiting for a replica that claimed them in a batch and is busy with older messages. What
is not applied meanwhile goes to the dispatcher once the reservation ends.
