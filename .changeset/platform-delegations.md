---
"@fundusstack/service-platform": minor
---

Delegations and the `jwt-bearer` grant (RFC 7523, policy § 9.7 (2), `FUN-218`). A user lets a service of the
installation act for them outside a request with `POST /auth/delegations` (`service`, `receivers`, `expiresAt` at most
90 days away; a recent session only, so no service can grant itself one), lists them with `GET /auth/delegations` and
revokes one with `DELETE /auth/delegations/{id}`; events `platform.delegation.created` and `platform.delegation.revoked`.
A delegation takes effect only as SpiceDB relationships, written before the answer, and its `delegate` expires with it.
The token endpoint accepts `urn:ietf:params:oauth:grant-type:jwt-bearer` from a service that authenticates with
`private_key_jwt` (with its secret it is `unauthorized_client`) and presents an assertion it signed for the user; it
issues a JWT with the user as `sub` and the service in `act` only while SpiceDB holds the delegation for the requested
receiver, else `invalid_grant`. Delegations end when the user is deactivated or deleted and when the organization
disables the product of the service. The metadata lists the grant.
