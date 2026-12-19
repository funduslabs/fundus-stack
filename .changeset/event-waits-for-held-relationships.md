---
"@fundusstack/events-server": patch
---

An event message is no longer delivered while an older relationship change of its tenant is held: claimed by another replica, or reserved by the request that queued it and applies it after the commit. Its consumers now see the relationships queued before it. Before, `service-platform`'s consumer of `platform.tenant.created` failed its first attempt whenever it ran while `POST /tenants` was still applying the tenant's relationships, and the event was retried. A relationship change in backoff, a dead one, or one whose claim ran out holds no event.
