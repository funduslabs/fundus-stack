---
"@fundusstack/service-platform": minor
"@fundusstack/platform-sdk": minor
"@fundusstack/authz": minor
---

Check the permission `operator` in SpiceDB and erase the credentials of removed operators.

- `@fundusstack/authz`: `composeSchema` adds the definitions `operator` and `installation`. An `operator` is a `member` of the one object `installation:installation`, which gives it the permission `operator`.
- The nine operations with `x-fundus-permission: operator` (`/tenants`, `/tenants/{id}`, the products of a tenant, `resend-owner-invitation`, `reset-owner-access`) now check that permission for the operator of the session and answer `403` (`permission_missing`) without it. Their documentation lists `403`; the check no longer depends on the kind of credential.
- At every start the platform brings SpiceDB in line with `platform.operators`, under an advisory lock so replicas that start together do it one after the other: it writes the relationship of every configured address that is new and deletes the others, through the outbox of the operator partition. `/health/ready` means that it is applied. The id of an operator is derived from its address, so SpiceDB holds no address.
- An address that was removed from `platform.operators` loses its sessions (`platform.session.revoked` with the reason `operator_removed`), its authenticator apps and its recovery codes at the next start. When the address is added again, the operator enrols a new app.
