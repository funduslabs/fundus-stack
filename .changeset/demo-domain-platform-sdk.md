---
"@fundusstack/platform-sdk": minor
---

`demoPlatformUrl` of `createPlatformClient`, `createSecretClient`, `createSecretBinder` and `handleDeletionEvent` names the
domain the demos of the installation are below. A credential of a direct subdomain of it is then accepted as one of a tenant;
look-alike hosts, deeper levels and the domain itself are refused. Without it nothing changes.
