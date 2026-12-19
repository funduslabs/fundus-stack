---
"@fundusstack/service-gateway": minor
---

`service-gateway` limits every request it forwards, the operations of the platform included: per tenant and per
credential for a caller whose session or token it exchanged, per client address for every other request (the sign-in
and the token endpoint among them). It counts in Valkey (`valkey.url`), so its replicas count together, and sends
`RateLimit` and `RateLimit-Policy` on every limited answer, not only on `429`. New settings of the `gateway` section:
`rateLimits.perTenant` (6000), `rateLimits.perCredential` (600), `rateLimits.perClient` (600),
`rateLimits.services.<slug>` and `durations.rateLimitWindow` (`1m`).
