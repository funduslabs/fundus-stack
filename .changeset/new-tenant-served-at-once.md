---
"@fundusstack/service-platform": patch
---

A new tenant is served at its address as soon as `POST /tenants` answers `201`, also while the outbox dispatcher is
busy. Before, a dispatcher that had claimed the tenant's relationship changes in a batch could hold them past the
request's two-second wait, so the tenant was still `setting_up` and its address answered `404` until the outbox caught
up. The request now reserves those changes and writes them itself; the same applies to the tenant of `platform.setup`.
