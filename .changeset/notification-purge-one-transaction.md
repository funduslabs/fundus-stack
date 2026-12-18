---
"@fundusstack/service-platform": patch
---

The purge of expired notifications deletes them for all tenants in one transaction instead of one per tenant, so a round takes no longer with more tenants. New row-level security policies on `notifications_notification` let it read and delete them.
