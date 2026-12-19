---
"@fundusstack/server": minor
"@fundusstack/service-gateway": minor
"@fundusstack/service-platform": minor
---

The way out trusts the certificate authority of a registered customer service. A call that names a customer service of
the caller's tenant (`customerService` of `createWayOutFetch`, header `X-Fundus-Customer-Service`) is checked against
the authority of that service's registration, which `service-platform` returns with the `way-out` lookup, and must stay
on its registered origin (`400` `invalid_request`); a slug the tenant does not have answers `404` `not_found`.
