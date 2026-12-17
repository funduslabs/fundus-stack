---
"@fundusstack/authz": minor
"@fundusstack/service-platform": minor
"@fundusstack/platform-sdk": patch
---

The permissions a customer service declares in its manifest (`x-invoices.approve`) are data, not schema: the base schema of `composeSchema` has the definition `customer_permission`, whose object `<tenant>/<slug>/<name>` is held by the tenant's owners, by whoever was given it directly (`assignee`) and by the assignees of the roles that contain it (`role`). Registering a customer service never writes the SpiceDB schema.

`service-platform` keeps the last valid manifest of each customer service (column `manifest`, migration 0036; fetching it follows with FUN-145). Its permissions appear in the permission catalogue of its own organization only, and roles, assignments (also to teams with or without subteams), the "no escalation" check and the evaluations of the authorisation API handle them like every other permission. Deleting a customer service removes its permissions from the organization's roles and assignments and deletes their relationships. Asking about a `customer_permission` object directly is `400`.

`readRelationships` and `deleteRelationships` of `@fundusstack/authz` take `resourceIdPrefix`, the resources whose id starts with it.

The `platform-sdk` types describe that deleting a customer service takes its permissions from every role and assignment.
