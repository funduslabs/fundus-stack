---
"@fundusstack/platform-sdk": minor
---

`handleDeletionEvent` handles the events after which a service deletes data for good
(`platform.tenant.purge_due`, `platform.product.purge_due`): it deletes, confirms to the platform, and deletes no data
of a product whose deletion no longer runs. `client.deletionConfirmations` reads and gives the confirmations.
