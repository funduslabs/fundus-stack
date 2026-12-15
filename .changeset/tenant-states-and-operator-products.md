---
"@fundusstack/service-platform": minor
"@fundusstack/platform-sdk": minor
---

Complete the tenant states and the operator endpoints of the platform.

- A new tenant is `setting_up` (`TenantsAttributes.status` has a new value) until its
  relationships are written; the platform then emits `platform.tenant.ready` and the tenant
  becomes `active`. Suspending a `setting_up` tenant is `409`.
- Suspending a tenant ends its sessions, tokens and OAuth authorisations
  (`platform.session.revoked` and `platform.token.revoked` with the reason `tenant_suspended`).
  Webhook deliveries of a tenant that is not active wait until it is active again.
- New operator operations: `GET /tenants/{tenantId}/products`, `GET` and `PATCH`
  `/tenants/{tenantId}/products/{id}` (enable or disable a product, with `If-Match`) and
  `POST /tenants/{id}/resend-owner-invitation`. New events: `platform.tenant.ready`,
  `platform.tenant.owner_invitation_resent`, `platform.product.disabled`.
- `syncEnabledProducts` writes SpiceDB only through the outbox under a per-tenant lock and
  deletes the relationships of a product that has no row, so a disabled product stays disabled.
