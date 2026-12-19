---
"@fundusstack/service-platform": minor
---

Breaking configuration change: `service-platform` no longer limits requests itself; `service-gateway` limits every
request before it reaches the platform (`gateway.rateLimits`). The platform keeps only its limit of sign-ins per email
address (`platform.rateLimits.signInsPerAddress`). These settings are removed and stop the start with a pointer to their
replacement: `platform.rateLimits.requestsPerClient` (now `gateway.rateLimits.perClient`),
`platform.durations.rateLimitWindow` (now `gateway.durations.rateLimitWindow`) and `platform.products[].rateLimits`
(now `gateway.rateLimits.services.<slug>`, with `perTenant`, `perCredential` and `perClient`); the chart's
`products[].rateLimits` is refused as well. The admission of a product call counts no rate limit any more. The API
document names `RateLimit` and `RateLimit-Policy` on every answer through the gateway and documents `429` on the
operations that had none: health, version, the OpenAPI document, the OAuth and OpenID Connect metadata, `authorize`,
the JWKS and UserInfo.
