---
"@funduslabs/service-platform": patch
---

The purge of expired sessions and sign-ins deletes them for all tenants in one transaction instead of one per tenant, so it takes no longer with more tenants. New row-level security policies on `identity_session` and `identity_sign_in` let it read and delete them.
