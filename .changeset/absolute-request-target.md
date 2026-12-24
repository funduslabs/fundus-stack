---
"@fundusstack/service-gateway": patch
---

A request with an absolute target is always taken for the host of the target, also when its `Host` header names another one.
Before, such a request could make the gateway take one address for another for up to `durations.tenantCache`.
