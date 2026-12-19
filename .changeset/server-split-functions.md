---
"@fundusstack/server": patch
---

The address guards, the JWKS cache, `readListPage`, `toOperationResponse` and `fromThrownError` are split into smaller functions, and the package has no type assertions left (07 Code style § 7.7 (5), § 7.9 (1)). The request state and the platform caller are typed keys of h3's `H3EventContext`. `createValkeyIdempotencyStore` checks a stored record with a zod schema and answers a value that is no record with `unavailable`. The JWKS import passes only the public RSA key (`kty`, `n`, `e`) to `importJWK`. Otherwise the API and its behaviour do not change.
