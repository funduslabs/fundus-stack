---
"@fundusstack/service-platform": patch
---

`listTenantProducts`, `getTenantProduct` and `updateTenantProduct` no longer answer `500` for an enabled product whose manifest never loaded (unreachable or invalid since the start). Such a product has no permission in the SpiceDB schema, so its `activeUsers` is `0` instead of a failed lookup.
