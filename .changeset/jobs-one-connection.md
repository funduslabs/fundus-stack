---
"@fundusstack/service-platform": patch
---

The weekly reminder of deletions and the refresh of the products each use one connection to the database, and none has a
transaction open while the platform waits for a product or SpiceDB. The refresh has a connection of its own beside the pool
while it runs, so a replica opens at most `platform.database.poolSize` + 1.
A single query that gets no connection within `platform.database.connectionWait` (10 seconds by default) now fails with `503`
`database_unavailable` like a transaction, instead of waiting for good. Queries that have their connection are not limited.
