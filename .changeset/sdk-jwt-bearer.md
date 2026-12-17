---
"@fundusstack/platform-sdk": minor
---

`createServiceCredentials(…).forUser(tenantId, userId, { audience })` gets a JWT for a user outside a request with the
`jwt-bearer` grant (RFC 7523, policy § 9.7 (2), `FUN-190`): an assertion for the user, signed anew for every request
with the key of `private_key_jwt`; the receiver sees the user in `sub` and the service in `act`. It needs the user's
delegation (`POST /auth/delegations`) and a private key; with a client secret it fails as `bad_request` before anything
is sent. One cached JWT per user and receiver, renewed like the others.

**Breaking:** `forwardedJwt` and `createProductCredentials` (with `ProductCredentials` and `ProductCredentialsInput`)
are removed, as the platform no longer accepts a JWT issued for a product. Use `createServiceCredentials(…).exchange`
for the caller of a request and `createServiceCredentials(…).forTenant` with `{ clientSecret }` for the service itself.
An OAuth error of the token endpoint now reads "refused the service credential".
