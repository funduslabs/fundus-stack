---
"@fundusstack/service-platform": minor
"@fundusstack/platform-sdk": minor
---

Operators delete a tenant in two steps (FUN-173). `PATCH /tenants/{id}` with `status: deletion_due` marks it: the
tenant is shut like a suspended one, nothing is deleted, and `status: suspended` cancels. No sooner than 30 days later,
`status: being_deleted` starts the final deletion, which cannot be cancelled. The platform emits
`platform.tenant.purge_due`, and only once every entry of `platform.products` has confirmed with `POST
/deletion-confirmations` that it deleted its data, the platform deletes the SpiceDB relationships, the data keys and
every row of the tenant. There is no way around a missing confirmation; `unconfirmedServices` of the tenant shows
which ones are missing.

The tenant status has the two new values `deletion_due` and `being_deleted`, and the tenant resource the attributes
`markedForDeletionAt`, `finalDeletionAllowedAt` and `unconfirmedServices`. The new setting
`platform.durations.tenantDeletionPoll` (1 minute) is how often the platform looks for tenants it can delete. The
database gets a migration.

Before a tenant can be deleted, every product needs a credential (`secret` or `jwks`) and an internal subscription to
`platform.tenant.purge_due`.
