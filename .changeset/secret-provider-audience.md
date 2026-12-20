---
"@fundusstack/secrets": minor
"@fundusstack/testing": minor
"@fundusstack/service-platform": minor
"@fundusstack/platform-sdk": patch
---

The secret provider gets JWTs of its own audience, `secret-provider` (`SECRET_PROVIDER_AUDIENCE` of `@fundusstack/secrets`).

- `@fundusstack/service-platform`: the client credentials grant issues a service's JWT for `audience=secret-provider`; token exchange, `jwt-bearer` and the tokens of a tenant's service accounts never do (`invalid_target`). No product may be named `secret-provider`.
- `@fundusstack/secrets`: `createSecretProviderClient` calls `token` with `{ tenantId, audience: "secret-provider" }` (`ISecretProviderTokenRequest`); the contract names the audience and a `401` for any other. Pass the audience on, e.g. `token: ({ tenantId, audience }) => serviceCredentials.forTenant(tenantId, { audience }).credential()`.
- Breaking for `@fundusstack/testing`: `startFakeSecretProvider` answers `401` to a token whose `aud` is not `secret-provider`. The fake platform issues such JWTs for client credentials.
- `@fundusstack/platform-sdk`: the generated types describe the new audience.
