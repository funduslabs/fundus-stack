# 0011: OAuth 2.1 and OIDC on our own code

- Status: accepted
- Date: 2026-11-30
- Settles: the identity spike of [G-0011 §6.3](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0011-reference-architecture.md) and the OIDC row of [G-0013](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0013-code-first-services.md) §5
- Amended by: [G-0013](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0013-code-first-services.md) (the OAuth and OIDC operations are Nitro route files, not dispatcher operations); [templated OAuth resources](#amendment-templated-oauth-resources) (2026-12-01)
- Builds on: [0010](./0010-service-platform-api-v1.md), [G-0012](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0012-platform-api-and-access-model.md) §7

## Context

`service-platform` is the OAuth 2.1 authorization server and OpenID
provider of every tenant (G-0012 §7, ADR 0010). G-0011 §6.3 left the
engine to a time-boxed spike: Better Auth (preferred) or panva
`node-oidc-provider`. When the spike ran, much of the platform already
existed (G-0013, `apps/service-platform`):

- The passwordless sign-in API (`/auth/sign-ins`, email code, MFA,
  operator realm), sessions in `identity_session` with the `fundus_session`
  cookie, opaque hashed tokens, invitations.
- One Nitro catch-all and our dispatcher (the first version of G-0013):
  operations come from `openapi/v1.yaml`, inputs are validated by generated
  zod, handlers are looked up by `operationId`, responses are validated in
  tests, and the coverage gate counts every operation × status. G-0013 now
  replaces the catch-all and the dispatcher with Nitro file routing; the
  outcome below does not depend on it.
- Tenant tables with `FORCE` row-level security, written only inside
  `withTenantTransaction`; every state change emits a `FundusEvent` through
  the outbox in the same transaction.
- From the OAuth surface: the client credentials grant for products,
  Authorization Server Metadata, the JWKS and signing keys in `signing_key`
  with rotation, the tenant issuer `https://<tenant-host>/`, client
  authentication (`client_secret_basic`/`_post`) and the OAuth error format.

The spec fixes a narrow profile: authorization code with `S256` PKCE only,
opaque access and refresh tokens stored hashed, refresh rotation with reuse
detection, one `resource` (RFC 8707) per grant, identity scopes only
(`openid profile email offline_access`), open Dynamic Client Registration
without RFC 7592 management, revocation (RFC 7009), `iss` in the
authorization response (RFC 9207), UserInfo, OIDC Discovery and Protected
Resource Metadata (RFC 9728) from product manifests. No implicit or hybrid
flows, PAR, JAR, DPoP, device flow, introspection or logout.

### What the spike found

Both candidates were installed in a throwaway project (Better Auth 1.7.29
with `@better-auth/oauth-provider` 1.7.29; `oidc-provider` 9.15.1) and run
against two tenant hosts.

| Question                        | Better Auth + `oauth-provider`                                                                                                                                                                                                                                  | `node-oidc-provider`                                                                                                                                                                                                                                           |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Per-tenant issuer               | `baseURL: { allowedHosts }` gives one issuer per host, but the issuer is `baseURL` plus `basePath` (`http://acme.localhost/api/platform/v1/auth` in the spike), not `https://<tenant-host>/`; a fixed `jwt.issuer` is the same for every host.                  | One `Provider` per tenant, created lazily and cached; issuer, `iss` and ID tokens were correct per host in the spike.                                                                                                                                          |
| Per-tenant users                | One global `user` table with a unique email: the same address on a second tenant host was refused (`USER_ALREADY_EXISTS`). Users per tenant need `tenantId` fields, and its adapter queries run outside our tenant transaction, so `FORCE` RLS hides every row. | No user store (`findAccount` is ours). Its storage is one generic adapter (`upsert`, `find`, `consume`, `revokeByGrantId`, …) with JSON payloads; the bundled one is a process-wide map, so tenant isolation rests entirely on an adapter we write per tenant. |
| Sign-in and sessions (FUN-20)   | Replaces them: `authorize` reads Better Auth's own session (`getSessionFromCtx`), so the email code, MFA, realms and `identity_session` would move to its `session`, `account`, `verification` tables and plugins, or be bridged into them.                     | Keeps them: the provider sends the browser to our screens (`interactions.url`) and we finish with `interactionFinished(req, res, { login, consent })`. It also keeps its own `_session` cookie and `Session`/`Interaction` records next to ours.               |
| PKCE, DCR, revocation, userinfo | All present (`/oauth2/*`), PKCE required by default, DCR behind `allowDynamicClientRegistration`; loopback redirect URIs are refused for the default `web` application type.                                                                                    | All present and certified; PKCE can be required for every client; reused codes and refresh tokens revoke the grant, as the spec demands.                                                                                                                       |
| Protected Resource Metadata     | A helper for resource servers; the manifest-driven document is ours either way.                                                                                                                                                                                 | Not part of it (RFC 9728 is the resource side); ours either way.                                                                                                                                                                                               |
| Signing keys                    | Its `jwt` plugin keeps keys in its own `jwks` table; with `disableJwtPlugin` ID tokens are HS256 with the client secret, which the spec (RS256, our JWKS) rules out.                                                                                            | Keys only as a static `jwks` option; our rotation in `signing_key` means rebuilding the tenant's `Provider` whenever the key set changes.                                                                                                                      |
| Router fit                      | Fixed paths (`/oauth2/authorize`, `/.well-known/…` under `basePath`) and its own router (`better-call`); the spec's `/auth/oauth/*` paths need rewriting.                                                                                                       | `Provider extends Koa` and takes Node `req`/`res`; it owns routing, parsing, errors and responses.                                                                                                                                                             |
| Events and transactions         | Its own hooks, outside our transactions.                                                                                                                                                                                                                        | Provider events (`grant.success`, `registration_create.success`) are fire-and-forget after the adapter wrote; an event in the same transaction as the change is not possible.                                                                                  |
| Weight                          | 23 packages, 21 MB installed (zod, kysely, jose, nanostores, `better-call`, telemetry, five database adapters); many optional peers.                                                                                                                            | 41 packages, 2.9 MB (koa and its tree, jose, debug).                                                                                                                                                                                                           |
| Code rules                      | Plugin objects and configuration callbacks; tables are named and shaped by the library.                                                                                                                                                                         | Classes (`Provider`, models, adapter) where the library needs them; acceptable, but a second programming model next to ours.                                                                                                                                   |

## Decision

**No engine.** `service-platform` implements the OAuth 2.1 and OIDC
operations of `v1.yaml` as ordinary routes of the service, on
`jose` (already used for the product JWT and JWKS) and `node:crypto`. No
new runtime dependency.

Reasons:

1. **The profile is narrow and fixed.** What remains after the existing
   building blocks is code issuance and exchange with `S256`, refresh
   rotation with reuse detection, client registration, revocation,
   UserInfo, ID tokens and two discovery documents. An engine's value lies
   in the many options the spec rules out.
2. **Both engines bypass what makes the service auditable.** Neither runs
   inside our transactions, so neither can emit `application.registered`,
   `authorized_application.*` or `token.revoked` with the change, nor store
   tenant data under `FORCE` row-level security without an adapter that
   reimplements their storage contract. Both bring a second router, error
   format and validation in front of our route handlers, the response
   validation and the coverage gate.
3. **Better Auth would replace finished work and the tenancy model.** It
   wants its own users, sessions, accounts and keys; tenant-owned users
   and the issuer `https://<tenant-host>/` do not come out of the box.
   G-0011 named it the preferred engine for the sign-in it would have
   provided; that sign-in is now built.
4. **`node-oidc-provider` is the stronger candidate and the fallback.** It
   fits tenant issuers and our sign-in screens, but with a provider per
   tenant, rebuilt on key rotation, a tenant-bound adapter, its own session
   cookie and Koa beside Nitro, the glue would be about as large as the
   remaining endpoints, and harder to test as a black box.

The cost is that we own the security of the flows. We accept it with
these rules, each covered by a feature of FUN-29:

- Exact `redirect_uri` match against the registered list (the loopback
  port excepted, RFC 8252 §7.3); unknown client, unregistered redirect or
  a blocked application is the 400 page, never a redirect.
- `S256` only; `code_verifier` checked with a constant-time compare of
  `BASE64URL(SHA-256(verifier))`.
- Codes: high-entropy, stored hashed, single use, 60 seconds, bound to
  client, `redirect_uri`, PKCE challenge, `resource`, `nonce` and session;
  a reused code revokes the grant.
- Refresh tokens rotate on every use; presenting a rotated one revokes
  the grant (`token.revoked`, `reason: reuse_detected`).
- Every secret (codes, access and refresh tokens, client secrets) is
  stored as a hash and compared in constant time; responses carry
  `Cache-Control: no-store`; `state` is returned unchanged and `iss`
  always (RFC 9207).
- The OAuth 2.0 Security BCP (RFC 9700) is the checklist for review. An
  OpenID conformance run (Basic OP profile) is a follow-up once a
  reachable test deployment exists.

If the profile grows (PAR, DPoP, logout, introspection, FAPI), this
decision is revisited, with `node-oidc-provider` as the first candidate.

## Consequences for FUN-29

**Plugging in.** No second router: each of `authorize`, `token`,
`registerClient`, `revokeToken`, `getUserinfo`, `getOpenIdConfiguration`,
`getProtectedResourceMetadata`, `list/get/updateApplication` and
`list/get/revokeUserApplication` gets a Nitro route file with its
`defineRouteMeta` like every other operation (G-0013 §2). The `authorize`
route answers its 400 page as `text/html` and redirects with `302` and
`Location`; the `oauthAccessToken` security scheme joins
`authenticateCredential` (opaque bearer, own prefix, `401` with
`WWW-Authenticate: Bearer error="invalid_token"` for UserInfo). Unknown
`grant_type` must answer `unsupported_grant_type` instead of the generic
`invalid_request` of a failed validation.

**Module and storage.** A new module `oauth` (handlers, services,
repositories, mappers, tables), all tables with `tenant_id`, composite
keys starting with it and `FORCE` RLS:

| Table                      | Holds                                                                                                                                                           |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `oauth_application`        | `app_` id = `client_id`, name, redirect URIs, client/logo URI, auth method, client secret hash, software id/version, status `active`/`blocked`, created/updated |
| `oauth_consent`            | user, application, product (`null` = sign-in with Fundus), claims, authorized/last used, revoked; one row per user × application × product                      |
| `oauth_grant`              | one authorization: user, application, `resource` product or none, scopes, `auth_time`, `amr`, session id, revoked (+ reason)                                    |
| `oauth_authorization_code` | hash, grant, `redirect_uri`, code challenge, `nonce`, expires, consumed                                                                                         |
| `oauth_token`              | hash, grant, kind `access`/`refresh`, expires, last used, rotated/consumed, revoked                                                                             |

`list/get/updateApplication` read `oauth_application`;
`list/get/revokeUserApplication` aggregate `oauth_consent` per
application. Revoking or blocking revokes consents, grants and tokens in
one transaction with its events.

**Sessions and sign-in (FUN-20).** `authorize` is public in the spec, so
the authentication middleware ignores cookies there; its service reads the
`fundus_session` cookie itself through an `identity` export (session,
`authenticatedAt` for `max_age`/`prompt=login`, MFA for `amr`). Without a
session it redirects to the sign-in screen with the authorize URL as the
return target; after sign-in the browser repeats the request.

**Consent: API addition needed first.** `v1.yaml` has no operation the
`/consent` screen can call to read a pending authorization or record the
decision. FUN-29 adds one, with its route metadata and feature, before
building `authorize`, for
example a pending authorization created by `authorize`
(`GET /auth/authorizations/{id}`) and its decision
(`POST /auth/authorizations/{id}/decision`, answering the redirect URL),
bound to the session and the interaction cookie like sign-ins, with
`authorized_application.created`/`.updated` on approval.

**Signing keys and tokens.** ID tokens use `signPlatformJwt` (RS256, the
current `kid`, `iss` from `tenantIssuerOf`, `aud` = `client_id`, five
minutes, `nonce`, `auth_time`, `amr`, `tenantId`, claims by scope); the
JWKS and `signing_key` rotation stay unchanged. Access and refresh tokens
are opaque secrets from `shared/crypto` (`hashToken`), not JWTs.

**What changes in FUN-25's pulled-forward work.**

- `tokenHandler` dispatches on `grant_type`: `client_credentials` stays
  `issueProductCredential` unchanged; the `501` branch goes;
  `authorization_code` and `refresh_token` get their own services.
- `readClientAuthentication` and `secretMatches` are reused for
  confidential applications (the secret compared against its stored
  hash); public clients send only `client_id`.
- `getAuthorizationServerMetadata` stays; `getOpenIdConfiguration` is
  `authorizationServerMetadataOf` plus the OIDC fields, so both documents
  agree by construction.
- `getJwks` and `shared/signing` stay as they are.
- Proxy: add `oauthAccessToken` to `PROXY_SCHEMES`; a token is accepted
  only for the product of its grant's `resource`, and the minted product
  JWT carries `act: { sub: <client_id> }`. A `401` on a path a manifest
  declares as an OAuth resource carries
  `WWW-Authenticate: Bearer resource_metadata="…"`.
- `revokeTokensOfRemovedPrincipal` (user deactivated) also revokes the
  user's OAuth grants and consents; refresh and proxy calls re-check
  license, `<namespace>.use`, application status and consent.
- `notImplemented.feature` is removed: with Nitro file routing an
  operation that is not built has no route.

**Elsewhere.** G-0013's stack row and G-0011 §6.3 name the two engines;
the workspace repository records this outcome there (separate change).
`@funduslabs/identity` stays a contract package to extract later, as
planned in FUN-14's last sub-issue.

## Amendment: templated OAuth resources

2026-12-01, FUN-35. MCP clients call the gateway at
`/api/mcp-gateway/mcp/{virtualServer}` (G-0012 §7.2), one URL and so one
OAuth resource per virtual server, which fixed paths in the manifest
cannot name.

- A manifest's `oauthResources` entry may hold `{parameter}` segments,
  e.g. `/mcp/{virtualServer}`. A parameter matches one path segment of
  unreserved characters (RFC 3986 §2.3) that does not start with a dot,
  so no `.`, `..`, empty or percent-encoded segment is a resource.
  Literal segments stay as free as before; `{` and `}` may only form a
  whole parameter segment.
- One matcher (`findOAuthResource`, exact match) serves the Protected
  Resource Metadata, the `resource` of `authorize` (and through the grant
  of `token`) and the `401` challenge of the proxy. `resource` must be the
  canonical URL: no query, fragment (not even an empty one) or dot
  segments. The challenge names `resource_metadata` only on the resource
  itself, not on paths below it, because the metadata's `resource` must
  equal the URL the client called (RFC 9728 §3.3).
- **Tokens stay bound to the product, not to the one path** (G-0012
  §7.6): a token issued for `/mcp/sales` is accepted on every path of the
  product, as before. Consent stays per user, client and product. Which
  virtual servers a user may reach is the product's decision (the gateway
  checks it with SpiceDB on every call); binding tokens to a path would
  need consent and grants per path and a second check in the proxy. This
  can be revisited if a product needs path-bound tokens.
- Removing a resource from a manifest does not end grants issued for it:
  they stay bound to the product, like every grant, until revoked.

## Alternatives considered

- **Better Auth with `oauth-provider`:** most features out of the box
  and the preference of G-0011, but global users, its own sessions, key
  table and paths; adopting it means rebuilding sign-in and tenancy around
  it. Rejected.
- **`node-oidc-provider`, one `Provider` per tenant:** certified and
  complete, and the spike showed per-tenant issuers work. Rejected for now
  because it sits outside our routes, transactions and outbox, needs a
  tenant-bound adapter and provider rebuilds on key rotation, and brings
  Koa and its own session cookie; first choice if the profile grows.
- **`node-oidc-provider` for `authorize` and `token` only, our code for
  the rest:** smaller surface, but two owners of grants and tokens, and
  revocation, consent listing and events would read its adapter payloads.
  Rejected.
