---
"@fundusstack/service-platform": minor
"@fundusstack/platform-sdk": minor
"@fundusstack/testing": minor
---

**Breaking:** every service of the installation is a service account of its own, and the token endpoint accepts
`urn:ietf:params:oauth:grant-type:token-exchange` (RFC 8693).

- `client_credentials` gives a service a JWT for itself with `sub` and `client_id` the slug of the service, not
  `product:<slug>`. `ProductPrincipal`, `ProductCredential` and the subject `product:<slug>` are gone; the service is
  the SpiceDB subject `service_account:<slug>`, a member of every tenant that has its product enabled.
- A new parameter `audience` (default `platform`) names the receiver of `client_credentials`: the platform or another
  service that the tenant has enabled. A product that is not enabled still gets a JWT for the platform, so that it can
  delete its data.
- `token-exchange` takes the JWT a service received (`aud` is that service) as `subject_token` and returns a JWT of
  another service or of the platform. It keeps `sub` and `tenantId`, names the calling service in `act` and
  `client_id`, and is valid 60 seconds. A `subject_token` issued to another service, an expired one, an unknown
  receiver and an application are refused.
- `platform.products[]` takes `jwks`, the public keys of the service for `private_key_jwt`, next to `secret`.
- `grant_types_supported` lists `urn:ietf:params:oauth:grant-type:token-exchange`.
- `@fundusstack/testing`: the fake platform issues `sub: <slug>` instead of `product:<slug>`.
