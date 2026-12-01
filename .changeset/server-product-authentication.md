---
"@fundusstack/server": minor
---

Add the product side of the platform JWT (ADR G-0011 §6.7, ADR G-0012 §4) and the shared `Idempotency-Key` store:

- `createPlatformJwtVerifier` verifies the platform JWT against the configured platform only: the JWKS comes from `<platformUrl>/api/platform/v1/auth/oauth/jwks` (by default the base URL of `issuers`), is cached (`jwksMaxAgeMs`), read again for an unknown `kid` at most once per `jwksRefreshIntervalMs`, and a failed or empty read keeps the keys read before; `iss` must be a tenant issuer of the configured installation, `aud` exactly the product slug, the token RS256, `typ` `JWT` and valid for at most 60 seconds. The result is `valid` with `PlatformJwtClaims`, `invalid` or `unavailable` (JWKS unreadable).
- `createProductAuthenticationMiddleware` answers `401` without a valid platform JWT and `503` without a JWKS, and puts the `PlatformCaller` (`tenantId`, principal, acting client, the token, `jti`, `iat`) into the request context; `readPlatformCaller` reads it.
- `createValkeyIdempotencyStore`, moved from service-platform, shares `Idempotency-Key` records between replicas through any client with the `IdempotencyValkey` commands; keys are namespaced by `service`, so services sharing one Valkey never meet.
- `verifyJwtOfIssuer` is removed: it trusted any issuer named by the unverified token and fetched its keys on every call.
