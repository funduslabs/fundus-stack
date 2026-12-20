---
"@fundusstack/service-platform": minor
"@fundusstack/platform-sdk": minor
---

Operators list the data of every disabled product of every tenant that waits to be deleted in one call, the longest
disabled first: `GET /tenant-product-deletions` (`listTenantProductDeletions`). Each item has the tenant, the product,
`dataStatus`, `disabledAt`, `finalDeletionAllowedAt` and, once the final deletion started, `unconfirmedServices`. With
`platform.operatorAddress`, every item of the operators' weekly deletion reminder links to its page of the operators'
console (`/tenants/<tenantId>`, `/tenants/<tenantId>/products/<slug>`), and the mail ends with the link to
`/deletions`, all with the scheme of `publicScheme`. The reminder period is the new `durations.deletionReminder`
(`7d` by default, as before).
