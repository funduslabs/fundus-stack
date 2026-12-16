---
"@fundusstack/service-platform": minor
---

The data of a disabled product can be deleted for good. No sooner than 30 days after a product was disabled for a
tenant, an operator starts it (`PATCH /tenants/{tenantId}/products/{id}` with `dataStatus: "being_deleted"`): the
platform delivers `platform.product.purge_due`, waits for the product's confirmation
(`POST /deletion-confirmations`) and then removes the tenant's permissions and relationships of the product. Enabling
the product before cancels. `GET /deletion-confirmations/{eventType}` tells a service whether a deletion still waits
for it, and the operators get a mail once a week while something waits to be deleted.

Products must handle the event (`handleDeletionEvent` of `@fundusstack/platform-sdk`): until a product has confirmed,
it cannot be enabled again for that tenant. Products disabled before this version keep their data until they are
enabled and disabled once more.
