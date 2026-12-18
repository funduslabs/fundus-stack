---
"@fundusstack/secrets": minor
---

Breaking: `createOAuthConnectionClient` requires `wayOut` (policy § 9.5 (6)). Every request to an OAuth target leaves through the way out of `service-gateway`, which checks the address it connects to; the client never connects to a target itself. The client's own address checks are gone: it refuses only loopback hosts (unless `allowLoopback`), and a private address is the way out's to refuse (`oauth_url_forbidden`). Pass `createWayOutFetch` of `@fundusstack/server` with the tenant's JWT for `gateway`.
