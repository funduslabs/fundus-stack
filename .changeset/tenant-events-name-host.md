---
"@fundusstack/service-platform": minor
---

The data of `platform.tenant.created` and `platform.tenant.updated` now also carries the tenant's current `name` and `host`, so an internal subscriber knows the tenant without asking the platform.
