---
"@funduslabs/server": minor
"@funduslabs/testing": minor
"@funduslabs/service-platform": minor
"@funduslabs/platform-sdk": minor
---

**Breaking:** every JWT that authenticates a call to a service is now an RFC 9068 access token.

- The header `typ` is `at+jwt`, the claim `client_id` is required and the claim `principalType` is gone. The verifier of `@funduslabs/server` refuses the old shape, so products upgrade together with the platform.
- A product credential is valid 60 seconds instead of 300.
- `PlatformCaller` is `{ sub, tenantId, act?, clientId }`. `principal`, `actingClientId`, `token`, `tokenId` and `issuedAt` are gone; a product that still forwards the JWT reads it from the `Authorization` header.
- The application of an OAuth access token is `client_id` and no longer `act`.
- `PlatformIssuers.operatorIssuer` lets a verifier accept the JWT of an operator, which has no `tenantId`.
