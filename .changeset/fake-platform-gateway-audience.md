---
"@fundusstack/testing": minor
---

The fake platform issues JWTs with `audience=gateway` as well, whose `aud` is then `gateway`: the JWT a service sends to the way out of `service-gateway` (policy § 9.5 (6)). Every other receiver but `platform` is still `400` `invalid_target`.
