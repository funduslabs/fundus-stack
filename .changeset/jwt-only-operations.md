---
"@fundusstack/service-platform": minor
"@fundusstack/service-gateway": minor
---

Breaking: every operation of the platform that is neither public nor of the authorisation server accepts only a JWT of
policy § 9.6 (`productJwt`), no session cookie, operator session or opaque token any more (§ 9.5 (3), (4), `FUN-189`);
`openapi:export` refuses an operation that does. A client reaches them through `service-gateway`, which exchanges its
cookie or token. The gateway now exchanges the session of an operator too: on the operator address the token endpoint
issues the operator's JWT (no `tenantId`, the operator address as `iss`), which the platform accepts while the operator
is listed in `platform.operators`. The gateway's own token exchange (its client certificate and `X-Fundus-Admission: 1`)
is no longer counted against the client's rate limit; the request it serves is.
