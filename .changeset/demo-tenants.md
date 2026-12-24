---
"@fundusstack/service-platform": minor
---

A tenant can be created as a demo, a tenant with an end date: `POST /tenants` takes `isDemo` and `expiresAt`, only
together and with a date in the future (`422` otherwise). Operators move the date with `PATCH /tenants/{id}`; whether a
tenant is a demo never changes after its creation (`409` in both directions), which the database enforces too. Both are
in the resources `tenants` and `organizations` and in the events `platform.tenant.created` and
`platform.tenant.updated`, and `GET /tenants` has the filter `filter[isDemo]`. Reaching the date does nothing by itself.
Existing tenants are no demos.
