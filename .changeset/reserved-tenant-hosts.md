---
"@fundusstack/service-platform": minor
"@fundusstack/core": minor
"@fundusstack/platform-sdk": patch
---

No tenant gets an address the installation reserves for its own hosts. The new setting `platform.reservedHosts` lists
labels under `baseDomain` (`www` reserves `www.<baseDomain>`, any port) and full host names; its default is `www`,
`mail`, `smtp`, `api`, `admin`, `operator`, `mailpit` and `smoke`, and a list of its own replaces it.
`POST /tenants` answers such an address with `409` `host_reserved` and creates no tenant, and a `platform.setup.address`
that is reserved stops the start. The operator address stays reserved without being listed (`409` `host_taken`).
Installations that already use one of the default names for a new tenant set `reservedHosts` to a list of their own.
`@fundusstack/core` registers the error code `host_reserved` (409).
