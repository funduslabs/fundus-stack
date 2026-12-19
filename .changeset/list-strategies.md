---
"@fundusstack/service-platform": minor
---

The lists of users, teams and service accounts choose their strategy by size. Up to `platform.lists.lookupLimit` (default 1000) visible ids they read those ids from SpiceDB `LookupResources` and pass them to SQL, as before. Above it they read the tenant's rows in chunks along the keyset cursor and check each chunk with one `CheckBulkPermissions`. Both give the same pages. `fundus_authz_checks_total` counts the bulk checks as `check=bulk`.
