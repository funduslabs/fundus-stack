---
"@fundusstack/core": patch
"@fundusstack/events-server": patch
"@fundusstack/manifest": patch
"@fundusstack/server": patch
"@fundusstack/testing": patch
---

Module-level values follow 07 Code style § 7.12: sets of names are `as const` arrays, computed numbers and strings are written as their value, and what was created at import is created on first use: the private address list of webhook checks, the schemas, scenario states and claimed ports of the test helpers (the port claims are released at exit as before, now registered on the first claim). `testing` reads the environment it hands to started services in a `config/` function. The public API is unchanged.
