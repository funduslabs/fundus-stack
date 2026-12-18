---
"@fundusstack/service-platform": patch
---

The objects the service creates once and shares (configuration, logger, telemetry, database pool, outbox, data keys, Valkey, stores, mail transport, internal fetch, realtime hub, product registry, caches) come from memoized `use<Name>` functions in `src/clients/` (07 Code style § 7.12). The plugin closes the connections on shutdown, now including the TLS file watch of the internal fetch. A configuration the service cannot run with still stops the start with the error logged.
