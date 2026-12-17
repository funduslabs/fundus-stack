---
"@fundusstack/service-platform": minor
---

**Breaking:** the platform answers `401` to a JWT issued for a product (`aud` the product) that the product sends on
(policy § 9.7 (1), `FUN-190`). Services exchange the JWT they received (`token-exchange`) or use their own JWT
(`client_credentials`) or one for a user (`jwt-bearer`), all with `aud: platform`. The description of the security
scheme `productJwt` names the three.
