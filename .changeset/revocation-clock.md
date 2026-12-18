---
"@fundusstack/service-platform": patch
---

Suspending a tenant or a service account, removing a user, disabling a product or moving a tenant ends every session, credential, token, grant and delegation that existed before it, decided on the database's clock alone: the cut-off is the time the database wrote the event's outbox message. Before, it was the event's `occurredAt` from the clock of the replica that emitted it, so a credential created a few milliseconds before a suspension could count as created after it and keep working when that clock ran behind the database's.
