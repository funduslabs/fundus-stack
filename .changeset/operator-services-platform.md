---
"@fundusstack/service-platform": minor
---

`platform.operatorServices` (`[{ slug, url }]`) lists the services operators reach on the operator address besides the platform, such as `service-operator` with the slug `operator`. The token exchange on the operator address now issues an operator's JWT for `platform` or for the slug of such a service (`aud` the slug, no `tenantId`, the operator address as `iss`) and refuses every other audience with `invalid_target`. On the operator address the admission of `/api/<slug>/…` is `404` for a slug that is no operator service and `401` unless the JWT is an operator's for exactly that slug; it names the service's `url`. No product may have the slug of an operator service.
