---
"@fundusstack/service-gateway": minor
---

The gateway forwards `/api/<slug>/v1/proxy/<target>/…` to the target of a gateway route (FUN-213):

- over mutual TLS with the tenant's client certificate, behind the address guard of the way out;
- with a JWT whose `aud` is `<slug>/<target>`, and no cookie or other credential;
- streamed in both directions, with `Set-Cookie` of the target dropped.

A route that does not exist or is off is `404`. A target that cannot be reached is `502` with `X-Fundus-<Slug>-Error: <slug>_unreachable`.
