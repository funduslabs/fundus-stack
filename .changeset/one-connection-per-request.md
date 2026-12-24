---
"@fundusstack/service-platform": patch
---

Ten or more simultaneous requests can no longer stop the platform: refreshing the token of an application and giving permissions of a product used a second connection to the database while they held one, and waited for each other for good.
A transaction that gets no connection within `platform.database.connectionWait` (10 seconds by default) now fails with `503` `database_unavailable`, and `fundus_platform_database_connection_wait_exceeded_total` counts it.
