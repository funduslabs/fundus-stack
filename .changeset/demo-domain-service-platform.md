---
"@fundusstack/service-platform": minor
---

Demos can have a base domain of their own, `platform.demos.baseDomain`, beside `platform.baseDomain` or below it: every demo
is directly below it, whoever creates it, and no other tenant is there (`422` and `409` `host_reserved`). The names of
`platform.reservedHosts` and the operator address belong to no tenant on either domain. Without the setting nothing changes.
Services that work for demos need the domain too: `demoPlatformUrl` of `@fundusstack/platform-sdk`.
