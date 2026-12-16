---
"@fundusstack/platform-sdk": minor
"@fundusstack/events-server": patch
"@fundusstack/testing": minor
---

`createServiceCredentials({ platformUrl, serviceSlug, authentication })` gets the JWTs of a service as policy § 9.7
demands: `exchange(receivedJwt, { audience })` exchanges the JWT the service received for one of the receiver
(`token-exchange`; the receiver sees the caller in `sub` and the service in `act`), and `forTenant(tenantId,
{ audience })` gets the service's own JWT for a tenant (`client_credentials`). `audience` is `platform` by default or
another service of the installation. The service authenticates with `{ clientSecret }` (`client_secret_basic`) or
`{ privateKey, keyId? }` (`private_key_jwt` with an `RS256`, `PS256` or `ES256` `CryptoKey`). JWTs are cached per
received JWT or tenant and receiver and renewed ten seconds before they expire, as fits their 60 seconds; this default
also applies to `createProductCredentials`. New types: `ServiceCredentials`, `ServiceCredentialsInput`,
`ServiceClientAuthentication` and `ReceiverOptions`.

`forwardedJwt`, `createProductCredentials`, `ProductCredentials` and `ProductCredentialsInput` are deprecated:
replace `forwardedJwt(jwt)` with `credentials.exchange(jwt)` and `createProductCredentials` with
`createServiceCredentials`. They go away together with the platform's acceptance of forwarded JWTs.

`platformEventTarget` and `platformRelationshipTarget` of `events-server` take the credentials of either function.

The fake platform of `testing` offers the token exchange grant and accepts the exchanged JWT of a caller at
`/authz/*`, with the caller as default subject; the sample product exchanges instead of forwarding.
