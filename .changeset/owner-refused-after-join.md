---
"@fundusstack/service-platform": patch
---

A request no longer answers before its permission changes are in SpiceDB just because the outbox dispatcher was busy: the owner who had just accepted the invitation to a new organization could get `403` `permission_missing` on the next request. `applyQueuedRelationships` logs `queued relationships not applied` when changes stay for the dispatcher. The outbox consumer that ends a tenant's setup no longer applies relationships itself; while they are pending it is repeated with backoff.
