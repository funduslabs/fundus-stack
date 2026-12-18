---
"@fundusstack/service-platform": patch
---

The shared code and every module of the service read the configuration, the database pool, the outbox, the data keys, the registry, the caches and the other shared objects through their `use<Name>` functions instead of the application context. Helpers that only needed one of them no longer take a context.
