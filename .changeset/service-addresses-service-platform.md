---
"@fundusstack/service-platform": minor
---

A service of the installation can have a public address of its own, for people who have no tenant yet:
`platform.serviceAddresses` (`host`, `slug`, `url`). No tenant can have such a host, on `baseDomain` or `demos.baseDomain`
(`409` `host_reserved`). Without the setting nothing changes. It needs the `service-gateway` of the same release.
