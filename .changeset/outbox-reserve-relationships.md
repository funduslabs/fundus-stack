---
"@fundusstack/events-server": minor
---

Add `reserveQueuedRelationships` to the outbox: at the end of the transaction that queued them, it keeps the tenant's
relationship changes from the dispatcher's batches for `reservationMs` (a new input of `defineOutbox`, default one
minute), so `applyQueuedRelationships` right after the commit applies them itself instead of waiting for a replica that
claimed them in a batch and is busy with older messages. The reservation is a lease: what a crashed or timed-out caller
did not apply goes to the dispatcher once it ends.
