---
"@fundusstack/service-platform": patch
"@fundusstack/service-gateway": patch
---

Module-level values follow 07 Code style § 7.12: arrays and objects of literals are `as const`, sets of names are arrays, Drizzle column maps and SQL fragments are functions, and objects are created where they are used. `service-gateway` has no application context any more: its configuration, transports, way-out guard, address book, caches and platform operations come from memoized `use<Name>` functions, created at start as before.
