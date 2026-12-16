---
"@fundusstack/service-platform": minor
---

Every tenant gets a certificate authority of its own, created when the tenant is set up (or at the first use), its key
encrypted with the data key of the tenant. With `platform.http.tls` the platform signs the gateway's client certificate
requests of a tenant (`POST /_internal/client-certificates`, only for the gateway's certificate of the internal
authority) for `durations.tenantClientCertificate` (`1d`). The admission of `/api/x-<name>/…` names the customer
service of the tenant, its tenant and the authority of its server, or answers `404` like a product that does not exist.
