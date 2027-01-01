# service-proxy

The single entry point of an installation (policy § 9.1, § 9.5; note "Proxy" in the vault). Every request
from outside passes it, and `service-platform` is reachable from it alone. It is a Nitro service of our own, not an
off-the-shelf reverse proxy. The image is `ghcr.io/funduslabs/service-proxy`, published for every version of this package, and its chart is [`deploy/charts/service-proxy`](../../deploy/charts/service-proxy/README.md), installed through the platform chart `fundus-platform`.

## What it does

| Request                                                                          | Answer                                                                                                                                                                                   |
| -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /health/live`, `GET /health/ready`, `GET /version`                          | its own, as JSON:API: ready when `service-platform` answers its readiness check and named the addresses of services, and `app-platform` answers the host page                            |
| any other request to a host that is no address of the installation               | `404` `not_found`, the same as for an unknown path ([below](#addresses))                                                                                                                 |
| any other request to the address of a suspended tenant                           | `403`: below `/api/` the error `tenant_suspended`, everywhere else a page that asks people to contact us                                                                                 |
| any other request to the address of an ended demo                                | `403`: below `/api/` the error `tenant_suspended`, everywhere else a page that says so ([below](#addresses))                                                                             |
| on the operator address, anything but an operation of the platform for operators | `404` `not_found`, as is an operation for operators only on the address of a tenant                                                                                                      |
| any request to the [address of a service](#addresses-of-single-services)         | forwarded to that service, without any credential, when its OpenAPI document declares the operation `public` for the address; everything else `404`, `/health/*` and `/version` included |
| on the operator address, `/api/<slug>/…` of a service of the operators           | admitted by `service-platform` (`platform.operatorServices`), then forwarded to the service with the operator's JWT for its slug as bearer token ([below](#addresses))                   |
| `/api/<slug>/…` of a product (every slug but `platform`)                         | refused with `400` when the path as sent is not in normalized form; otherwise admitted by `service-platform`, then forwarded to the product with its JWT as bearer token                 |
| `/api/platform/…`, an operation outside the authorisation server                 | forwarded to `service-platform` with a platform JWT instead of the session cookie or opaque token ([below](#credentials))                                                                |
| `/api/<slug>/v1/proxy/<target>/…` of a service                                   | admitted by `service-platform`, then forwarded to the target of the [proxy route](#proxy-routes) over mutual TLS with the tenant's client certificate                                    |
| `/_modules/<slug>/<path>`                                                        | a file of a module of the tenant, from the module's server ([below](#module-proxy))                                                                                                      |
| `/_modules/_check/<slug>/<path>`                                                 | a file of a customer module of the tenant, also a switched-off one, for its checks in the administration ([below](#module-proxy))                                                        |
| everything else: the authorisation server, `/.well-known/…`, the host page       | forwarded to `service-platform` unchanged                                                                                                                                                |

A write with a session cookie whose `Origin` is not the requested host is `403` `forbidden`, before anything else (policy § 9.4 (2)).
Every request it forwards counts against the [rate limits](#rate-limits) of its caller.
Every request but its own gets one entry in the [access log](#access-log).

## Addresses

Every tenant stores its full address, and the proxy looks up what the `Host` of a request is before anything else
(note "Tenancy", Addressing): it asks `service-platform` (`X-Fundus-Lookup: address` with `X-Fundus-Admission: 1`, no
credential and no other header of the client) and keeps the answer in the memory of the replica for `durations.tenantCache` (5 s), also the answer that a
host is no address. A suspension, a reactivation or a new address therefore reaches the proxy within that time; the
platform checks the tenant on every request anyway.

- **No address.** `404` `not_found` with the body of an unknown path (`No operation has the path /….`), before any
  credential is read. There is no tenancy mode and no base domain on this path.
- **A suspended tenant** (also one marked for deletion): `403`, below `/api/` the error `tenant_suspended`, everywhere
  else a page that asks people to contact us. A tenant that is still being set up has no address yet; one being deleted
  still reaches the platform, which serves only the services that confirm the deletion.
- **An ended demo**, which the platform names in its answer (`endedDemo`): the same `403`, but the page says in the language of
  the demo that it has ended, until when its data is kept and where to ask, the last two when the platform names them
  (`endedDemoPageOf`). It names neither the organisation nor a person, needs no script and loads nothing; its Content
  Security Policy allows its one inline style by hash (`endedDemoPolicy`) and nothing else. While the demo is
  being deleted, the page stands in place of the host page and every other path still reaches the platform. A platform that sends no
  `endedDemo`, or one the proxy cannot read, leaves the page of a suspended tenant.
- **The operator address** reaches the operations of the platform whose `servers` in its OpenAPI document name
  `operatorHost`, and the services of the operators that the platform lists in `platform.operatorServices`, such as
  `service-operator` at `/api/operator/…`. For such a call the proxy exchanges the operator's session, and nothing
  else, for the operator's JWT with `aud` the slug (no `tenantId`, the operator address as `iss`), asks the platform to
  admit it like a call to a product and forwards it to the address the admission names. A slug the platform does not
  list is `404` like an unknown path; without an operator session the platform's `401` is the answer. Every other
  request there, a product, a customer service, a proxy route, the host page or the files of modules included, is
  `404`.
- **The address of a service** (`platform.serviceAddresses`) reaches the public operations of that service and nothing else
  ([below](#addresses-of-single-services)).
- **The address of a tenant** reaches no operation whose `servers` name only `operatorHost` (`404`).
- **A product or extension that is not enabled** answers exactly as one that does not exist and as an unknown path.
- **A JWT of another address.** The services take the tenant from the JWT alone, never from `Host`. So a bearer JWT
  a client sends whose `tenantId` is not the tenant of the address, one without `tenantId` at a tenant's address, or one
  with `tenantId` at the operator address, or one whose payload cannot be read, is `401` `unauthenticated`, the body the
  platform sends (`assertJwtOfAddress`; read, not verified: the platform verifies it).

The host of a request is the one of its target when the client sends an absolute target (`GET http://host/path`), whatever
its `Host` header says (RFC 9112 § 3.2.2); the services get that host.

## Addresses of single services

The platform can give a service an address of its own (`platform.serviceAddresses`), for operations that serve people who
have no tenant yet (policy § 9.5 (9); `src/modules/serviceAddress/`). A middleware before the module proxy, the host page
and the forwarding answers every request there, so nothing else can:

- **Which hosts these are** the proxy keeps in memory. It asks the platform at the start and every 5 seconds
  (`X-Fundus-Lookup: service-addresses`), never for a request, so nothing waits and an installation without the setting
  behaves as if it did not exist. A replica is ready only once it knows them. The service of a host comes from the
  [lookup of the address](#addresses); while that fails, the answer is `502`.
- **What is served.** An operation below `/api/<slug>/` that the service's OpenAPI document
  (`/.well-known/fundus-openapi/v<N>` at the root of the origin of its `url`) declares for this address: its
  `x-fundus-permission` is `public`, and its own `servers`, or those of its path, name the variable `{serviceAddress}`
  (`https://{serviceAddress}`). The `servers` of the whole document do not count, so a new operation that is only `public` is
  not on the internet. Also `OPTIONS` on the path of such an operation, and `HEAD` for a `GET`.
- **What is not.** Everything else is `404`: other operations and methods of the service, its health checks, version and
  documents whatever they declare, every other service, the platform, modules, pages, and the proxy's own `/health/*` and
  `/version`, which stay reachable at every other host.
- **The path** is judged and forwarded exactly as sent: another case, a trailing slash, an encoded letter or slash, `//` or
  a dot segment is another path, so `404`. Where several templates fit (`/items/{id}`, `/items/export`), all must be served.
  A template with a parameter in a part of a segment (`/items/{id}:cancel`) counts there too, but is itself never served.
- **The document** is read at the first request that needs it and again after `durations.serviceDocumentRefresh` (1 minute),
  so an operation that is no longer public is refused within that time. While it cannot be read, the last one holds until
  it is `durations.serviceDocumentMaxAge` (15 minutes) old. After that, and while it was never read, nothing is served.
- **Headers.** Of the client's headers the service gets only `Accept`, `Accept-Language`, `Content-Type`, `Origin`,
  `Access-Control-Request-Method`, `Access-Control-Request-Headers`, `If-Match`, `If-None-Match` and `Idempotency-Key`
  (`ALLOWED_HEADERS`), besides what the proxy sets itself: `traceparent`, which continues the client's trace, and
  `X-Forwarded-For`, `-Host` and `-Proto`. Everything else stays behind, also `User-Agent`, `Referer`, `Accept-Encoding`
  (answers are not compressed), `Last-Event-ID` and `Content-Length` (a body arrives chunked, so the service has to
  count its bytes). A service that needs another header gets it through that list, with a scenario.
- **No credential in either direction.** So the service gets no cookie and no `Authorization`, and nothing that claims
  another client address, path or method. Its `Set-Cookie` and `Authorization` do not reach the client. There is no
  session, so neither `Origin` nor a JWT is checked.
- **CORS** is the service's own: its answers pass unchanged and the proxy adds none. A script of another origin therefore
  cannot read what the proxy answers itself (`404`, `429`, `502`, `504`).
- **The client address** is in `X-Forwarded-For`, as the only entry: the one the proxy determined, which a client cannot
  choose as long as `http.trustedProxies` names nothing but the proxies in front. The service uses it for limits of its own
  when it trusts `service-proxy` as a proxy.
- **Limits.** Every forwarded request, `OPTIONS` included, counts per client address (`rateLimits.perClient`, or
  `rateLimits.services.<slug>.perClient`). A refused one counts too, against the same number in a
  [counter of its own](#refused-requests). Timeouts, mutual TLS and the access log are those of every other request. The
  proxy limits no body anywhere: the service limits what it reads.

## Credentials

On every operation of the platform that takes a JWT, which is every one that is neither public nor of its
authorisation server, the proxy replaces the user's or operator's session cookie or a service account's access token
(policy § 9.5 (2)): it gets a platform JWT by token exchange at the token endpoint
of `service-platform` (policy § 9.2 (6), RFC 8693: `POST /api/platform/v1/auth/oauth/token` with `client_id`
`service-proxy`, the session ID or token as `subject_token` and `audience=platform`), authenticated by its client
certificate of the internal authority alone (`tls_client_auth`, RFC 8705), and sends that as the bearer token. No session cookie and no opaque token goes on, also when none authenticates anybody: the platform then answers as
to a request without a credential. A JWT of a service stays. Which operations these are the proxy reads from the
platform's OpenAPI document (`/.well-known/fundus-openapi/v1`, again every minute).

The operations of the authorisation server get the request unchanged: every operation the document marks
`x-fundus-credential: forwarded`, which the platform declares on exactly its OAuth and OpenID Connect endpoints and the
operations that issue, read, step up or end a session, an MFA factor or a consent (policy § 9.5 (2); `openapi:export`
of the platform checks it). A public operation (`x-fundus-permission: public`, such as the platform's OpenAPI
document) gets no session cookie and no `Authorization`. On the operator address the operator's session becomes the
operator's JWT (no `tenantId`, the operator address as `iss`). Every path the document does not contain (the host page)
still gets the request unchanged (FUN-157). The JWT never reaches a client. The exchange needs
`tls` (mutual TLS to the platform): without it, or with another certificate, the platform answers `invalid_client`, and
the proxy answers `502` and logs an error instead of passing the credential on. A `429` of the token endpoint is the
client's `429`; the exchange itself, sent with `X-Fundus-Admission: 1`, is not counted against the client's rate limit. Neither the credential nor the JWT is logged.

**Cache.** The JWT is kept in the Valkey of `valkey.url` for at most 55 seconds, under the hash of the credential, for
one kind of credential, host and receiver. The platform deletes it when it revokes the session or token (sign-out,
"sign out everywhere", deactivation, suspension, a new tenant address, a revoked client secret), and refuses the entry
for 70 seconds so that one written meanwhile is not used.

**Event streams.** The platform's event stream gets the JWT too. As it stays open for long, the proxy checks every
`durations.revocationCheck` (5 seconds) whether its session or token was revoked, and closes it then; the platform,
which sees only the JWT, cannot. A Valkey that does not answer closes the stream too, and the client opens it again.

**How fast a revoked credential is refused.** With the next request. A deactivated user or service account is refused
with the next request also without the cache, as the platform checks it on every one. Only if Valkey cannot be written
when the credential is revoked, or a session ends by expiry, does the cached JWT live on: at most 65 seconds (60 seconds
of validity and 5 of clock tolerance). A JWT of a product that was already issued ends the same way.

## Forwarding

- **Admission.** For a call to a product or a customer service the proxy first gets the receiver's JWT (`aud` its
  slug, 60 s) for the client's session cookie, service account token or OAuth access token (only for the product of its
  grant) by token exchange, cached like the platform's; a receiver the tenant has not enabled or registered is `404`, with the body of an unknown path.
  Then it sends `service-platform` the request it received, without the body, the cookie and the client's
  `Authorization`, with that JWT and the header `X-Fundus-Admission: 1`. The platform resolves the tenant from the host,
  verifies the JWT, checks that the product is enabled for the tenant and applies the rate limits. It answers `200`
  with `{ base, path }`; every other answer (`401`, `404`, `429`, `503`) is the answer to the client. The cookie and the
  credential of the client never reach the platform's admission or the product.
- **No permission check.** The proxy and the platform's admission check no permission. A product checks
  `<slug>.use` and the permission of every route itself (§ 9.8 (7)).
- **Streaming.** Request and answer are streamed in both directions: server-sent events and the streams of the MCP
  protocol pass through. Only the status and headers must arrive within `durations.forwardTimeout`; a streamed
  answer has no total limit and is closed after `durations.forwardIdleTimeout` of silence. A stream of server-sent
  events (`text/event-stream`) may be silent between two events for long, so it has its own limit,
  `durations.eventStreamIdleTimeout`: its service sends keep-alive comments (`service-platform`'s event stream
  `: ping` every `durations.eventStreamHeartbeat`, 25 s), and silence longer than three of them means the service
  hangs. Keep the limit above the heartbeat of every service behind the proxy. A client that goes away cancels the
  request to the service. A service that cannot be reached is `502`, one that is too slow `504`.
- **Unread bodies.** A service may answer before it has read the whole request body, such as with `413`. What it left
  is still in the connection, and the next request on it, perhaps somebody else's, would wait behind it. So the proxy
  keeps a connection only when the body was surely read: there was none, or it was sent completely before the answer,
  has at most 64 KiB and was not refused (status below `400`). Otherwise it closes the connection after the answer. The
  rest of the client's body is discarded, so that the client's own connection stays usable.
  When the service closes the connection while the body is still being sent, its answer reaches the client all the same.
- **Trace context.** The proxy continues the `traceparent` of the client or starts a new trace, passes its own
  span on as `traceparent` and returns `traceresponse`. The trace id is the only correlation id (§ 10.7 (5)): no
  `X-Request-Id` is read or set.
- **State.** None of its own: what it keeps (the platform's operations, the path templates, the exchanged JWTs) it can
  get again.

## Access log

The proxy writes the one access log of the installation (policy § 10.4 (1)); `service-platform` and the products
log no request they handled. It writes exactly one entry (`msg` `request`) for every request it handles, but its own
`/health/*` and `/version`, also for one it refuses itself or that the admission refuses:

| Field                                                           | Value                                                                      |
| --------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `method`, `status`, `durationMs`                                | of the request; the duration until the answer's status and headers         |
| `path`                                                          | the path template (§ 10.6 (2)), never the path of the request or its query |
| `tenantId`                                                      | when known: from the product JWT of an admitted call or an exchanged JWT   |
| `traceId`, `spanId`, and the fields of every entry (§ 10.5 (1)) | as in every entry of the request                                           |

It never holds `sub`, `act`, the client's address or the user agent. A call through the [way out](#way-out) is logged
there, with the host instead of the path.

**The path template** is the path of the OpenAPI document of the service that serves the request
(`/.well-known/fundus-openapi/v<N>`, policy § 9.5 (7)), the most specific that matches, with `v<N>` the version the
path names after `/api/<slug>/` (`v1` otherwise): the platform's for everything that goes to `service-platform`, the
product's (at its `base`, like its manifest) for an admitted call to a product. A product's document names its paths
as the client calls them, `/api/<slug>/v1/…`. Each document is read at the first request that needs it and again every
minute, through the same transport as the requests; while one cannot be read, the last one holds (a warning is
logged), and the entry is written after the answer, so reading it never holds a request back.

**A path without a template** is logged with a template in which every part the client chose is a parameter:

| Request                                                               | `path`                                                                                                                          |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| an admitted call to a product that its document lacks                 | `/api/<slug>/{path}`                                                                                                            |
| a refused request below `/api/<slug>/` at the address of that service | `/api/<slug>/{path}`                                                                                                            |
| `/api/platform/…` that the platform's document lacks                  | `/api/platform/{path}`                                                                                                          |
| a customer service (`/api/x-<name>/…`)                                | `/api/x-{name}/{path}`: a tenant chose the name, and its server, which a tenant entered, publishes no document the proxy trusts |
| any other `/api/<slug>/…`, also a product that is not admitted        | `/api/{slug}/{path}`                                                                                                            |
| the files of modules (`/_modules/…`)                                  | `/_modules/{path}`                                                                                                              |
| everything else: the host page and its routes, `/_internal/…`         | `/{path}`                                                                                                                       |

Every answer it forwards carries `Via: 1.1 fundus-proxy`.

## Mutual TLS

With `tls` (`certificateFile`, `privateKeyFile`, `authorityFile`, `reloadInterval`; `tlsFilesSchema` of
[`@fundusstack/server-sdk/mtls`](../../packages/server-sdk/README.md#mtls)) every connection to `service-platform` and to a product is mutual
TLS: the proxy presents its certificate of the internal authority and accepts a server only with a certificate of that
authority for the host name of its address, not for the `Host` of the client, which it keeps for the platform. It
refuses every `http:` address with `502` before it sends anything, and `platformUrl` must then be `https:`: there is no
fallback to plain HTTP. Renewed files are used for new connections within `reloadInterval`, while running requests
and streams finish on the old ones. Without `tls` the proxy logs a warning at start that these connections are not
encrypted. The compose setup runs with it (`deploy/compose/`, README: Mutual TLS).

Later tickets move the rest of the entry point here: rate limits (FUN-162).

## Customer services

A call to `/api/x-<name>/…` is admitted by `service-platform` like a call to a product; the answer names the customer
service the tenant of the host registered (`404` for any other slug, also one of another tenant), its tenant and the
authority of its server certificate. The proxy then reaches it over mutual TLS with a client certificate of the
tenant's own authority (`src/transport/createTenantTransport.ts`):

- **Keys stay here.** Every replica creates its own key per tenant at the first call and has the platform sign a
  request for it (`POST /_internal/client-certificates` over mutual TLS with the proxy's certificate, with
  `X-Fundus-Admission: 1`). The key is never stored or sent. Clients get `404` for `/_internal/…`.
- **Renewal.** After two thirds of its life (`durations.tenantClientCertificate` of the platform, `1d`) the
  certificate is renewed with a new key while the old one is still used, so no request waits.
- **Pools.** One agent per tenant, server authority and certificate: a connection never carries the certificate of
  another tenant, and requests on an older certificate finish before its agent closes.
- **The server.** Trusted only with the authority the registration names; the JWT's `aud` is the slug.
- **Its address.** A tenant entered it, so it passes the address guard of the [way out](#way-out) (policy § 9.5 (6)):
  every agent of a tenant is guarded (`guardAgent` of `@fundusstack/server-sdk/http`), and what the way out refuses is `502`
  `bad_gateway` here, checked on the address dialled after the name is resolved (DNS rebinding), before any connection
  is opened. The answer does not tell a refused address from an unreachable one; the proxy's log names the cause
  (`outbound_address_forbidden`). A new guard, after the addresses of `service-platform` or Valkey changed, retires the
  pooled agents. Every other connection to a server of a tenant, such as a [customer module](#module-proxy), takes its
  agent from `tenantTransport.agentFor` and is guarded the same way.

It needs `tls`: without it a call to a customer service is `502`.

## Proxy routes

A service of the installation opens a target outside the installation to the signed-in users and service accounts of a
tenant: it registers a route with `service-platform` (`/api/platform/v1/proxy-routes`), and the proxy forwards
`/api/<slug>/v1/proxy/<target>/…` to the route's URL (note "Connector request flow", Route through the API gateway;
`src/forwarding/forwardThroughRoute.ts`). The proxy holds no code for the service, and the path is reserved for routes
in every service.

- **Lookup.** The token exchange (`audience` `<slug>/<target>`) and the admission read the route from `service-platform`
  for every call, so a route that is switched on works with the next call, without a restart, and one that is switched
  off, removed, of another tenant or of a service the tenant did not enable answers `404` like an unknown path. Nothing
  about a route is cached but the exchanged JWT, and the admission refuses a route that is off whatever the JWT.
- **Credentials.** The target gets the JWT for `<slug>/<target>` as bearer token (policy § 9.6 (2), (3)) and nothing
  else of the client's credentials: no cookie, no other `Authorization`, no `Proxy-Authorization` and none of the
  proxy's `X-Fundus-*` headers. It checks no permission: the target verifies the JWT against the JWKS of the tenant's
  issuer and decides itself. A write with a session cookie whose `Origin` is not the requested host never reaches it
  (`403`, policy § 9.4 (2)).
- **Connection.** Over TLS with the client certificate of the tenant, from the pools of the
  [customer services](#customer-services), and only to an address the address guard of the [way out](#way-out)
  allows, checked on the address dialled after the name is resolved (DNS rebinding). The server certificate is checked
  against the authority of the route, or the public ones when it names none. No redirect is followed: it is the answer.
- **Answers.** Streamed in both directions, server-sent events included. Every answer of the target, an error included,
  goes back unchanged but for `Set-Cookie`, which is dropped: a target never sets a cookie on the tenant's origin. What
  the proxy answers itself because the target cannot be reached or its address is refused is `502` `bad_gateway` with
  `X-Fundus-<Slug>-Error: <slug>_unreachable` (`X-Fundus-Connector-Error: connector_unreachable` for `connector`); the
  log names the cause.
- **Access log.** `/api/<slug>/v1/proxy/{target}/{path}`: a tenant chose the target and the path.

## Module proxy

The browser loads every file of a module from the tenant's own origin, at `/_modules/<slug>/<path>`, never from the
module's server (note "Module federation", Module proxy; `src/modules/moduleProxy/`):

- **Who.** Only the user session of the tenant of the host (`401` without one; an access token of a service account is
  no session). The proxy exchanges the session for a platform JWT and asks `service-platform` for the modules of the
  tenant (`X-Fundus-Lookup: modules`), in the order of the module list. A module that is not in it, also of a product
  that is not enabled or a customer module that is switched off, is `404`. It checks no permission, version or license:
  every user loads every module's configuration, whose `isEnabled` decides.
- **What.** `GET` and `HEAD` only (`405`), a path in normalized form (`400`), and only JavaScript, CSS, JSON, fonts and
  images (`404`), with the media type of the extension, never the server's, `nosniff` and a sandboxing CSP. The content
  is not checked.
- **From where.** `<module url>/<path>`: a module of the installation over the internal transport (mutual TLS with
  `tls`), a customer module with the client certificate of the tenant, a public authority for its server, or the one registered for its [address](#certificate-authorities-of-addresses), and the address
  guard of the [way out](#way-out) (`502`, before any connection). No cookie, credential, query or client address goes
  along, only `If-None-Match` and `If-Modified-Since` of a file that is revalidated. A redirect is `502`, the server's
  `404` is `404`, every other status `502`.
- **Cache.** The entry and every other file without a content hash in its name are fetched every time and answered with
  `Cache-Control: private, no-cache` and the server's `ETag` and `Last-Modified`, so a new build is live on the next page
  load. A file with one (eight or more hexadecimal digits before the extension, `123.0a1b2c3d.js`) is
  `private, max-age=31536000, immutable` and kept in the Valkey of `valkey.url` for a week, up to 8 MiB, under the
  tenant, the module and the hash of the path, once it arrived whole: a file served to one tenant is never served to
  another. Without `valkey.url`, or while Valkey does not answer, every file is fetched.
- **For the checks.** At `/_modules/_check/<slug>/<path>` the proxy serves a customer module of the tenant whether it is
  switched on or off, so that the administration loads it in the admin's browser and runs the checks before switching it
  on (note "Module federation", Registration). The modules come from the lookup `X-Fundus-Lookup: module-checks`, which
  `service-platform` answers only for a user who holds `platform.manage_modules` (`403` `forbidden` for anyone else); a
  module that is not registered is `404`. Every file is fetched from the module's server every time, without a
  conditional request, never kept in Valkey and answered with `Cache-Control: no-store`. Every other rule above holds.

## Host page

The proxy serves the host `app-platform` from the address `appPlatformUrl` (note "Architecture overview";
`src/modules/hostPage/`): every `GET` and `HEAD` in normalized form at the address of an active tenant, outside `/api`,
`/_modules`, `/_openapi`, `/_internal`, `/.well-known`, `/health` and `/version`, goes with `GET` to `app-platform`,
without the query, a cookie or a credential, over the transport of the installation: with `tls` mutual TLS with the
internal authority, like every service, and `appPlatformUrl` must be `https:`. The page's integrity matters: whoever
could rewrite it could run script past the Content Security Policy. Its image (`@fundusstack/server-sdk/static`) answers a
file of the build or, for every other path, the page, so the host's router handles the path; a missing file below `/static/` is `404`.

- **Files** keep the media type and caching of `app-platform`.
- **The page** gets a fresh nonce in place of `__FUNDUS_CSP_NONCE__`, `Cache-Control: no-store` and the Content
  Security Policy: `default-src 'self'`, scripts, images, fonts and connections of the tenant's origin only, styles
  only with the nonce, no objects, frames, base or foreign forms. A browser without the cookie `fundus_browser` gets
  it, for the sign-in API only.
- **Local modules.** For a request with a session, the proxy looks up the modules (`X-Fundus-Lookup: modules`) and
  adds the origin of each active local module of the user to `script-src`, `style-src`, `img-src`, `font-src` and
  `connect-src`, with its WebSocket (`ws:`) for the development server. The platform names them only while the user
  holds `platform.develop_modules`; another user of the tenant never gets them. Without a session, or when the lookup
  fails, the page has the policy without them.
- Every answer has `X-Content-Type-Options: nosniff`, `Referrer-Policy: same-origin` and
  `Cross-Origin-Opener-Policy: same-origin`. The proxy checks no permission: the page is public, its API calls are
  not.

## Way out

The services of the installation call URLs that tenants entered through the proxy (policy § 9.5 (6)), on a port of
its own (`wayOut`, required: no service connects to such a URL itself, so the proxy does not start without it). A port it cannot listen on ends the proxy, as a taken public port does: whatever held it would
get the calls and the JWTs of the services. Nothing outside reaches it: no Ingress or published port points to that port, and the public port
has no way to it. A service uses `createWayOutFetch` of [`@fundusstack/server-sdk/http`](../../packages/server-sdk/README.md#http).

- **The request.** Any method, headers and body; `X-Fundus-Url` names the `http:` or `https:` URL to call, and
  `Proxy-Authorization: Bearer <JWT>` authenticates the service for one tenant (`aud` `proxy`, from
  `client_credentials` or token exchange with `audience=proxy`). The proxy asks `service-platform`, which signed it,
  to verify it (`X-Fundus-Lookup: way-out`); anything else is `401`. With `tls` the port serves mutual TLS only, so a
  caller also needs a certificate of the internal authority.
- **What is refused** (`502` `outbound_address_forbidden`): loopback, link-local and cloud metadata addresses,
  `wayOut.clusterNetworks`, `wayOut.blockedNetworks`, the addresses of `service-platform` and Valkey, multicast and
  reserved ranges, and the 6to4, Teredo and local-use NAT64 ranges; with `wayOut.shouldBlockPrivateNetworks` also all private
  networks. Other private addresses are reached, but for a call with `X-Fundus-Private-Networks: refuse`, which
  refuses all private networks too and presents no client certificate of the tenant (`service-platform` sends it for
  the `jwks_uri` of an open client registration). The address is checked on the exact address dialled, so a name that
  resolves differently a moment later does not get through.
- **What goes through.** Headers and credentials unchanged, request and answer streamed in both directions. Held back:
  the headers of the connection and of the way out, `traceparent` and `tracestate`. No redirect is followed: it is the
  answer, and a service that follows it makes a new call.
- **Client certificate.** An `https:` server that asks for one gets the certificate of the tenant's own authority (as a
  [customer service](#customer-services) does, from pools of its own); this needs `tls`. Such a server must have a
  certificate of a public authority or of the one registered for its [address](#certificate-authorities-of-addresses),
  unless the call names a customer service of the tenant with
  `X-Fundus-Customer-Service: <slug>` (`service-platform` does this to fetch its manifest): the platform's lookup then
  also returns that service's URL and authority, the proxy trusts the authority for the server and answers
  `400` `invalid_request` to a URL off the registered origin, and `404` `not_found` when the tenant has no such service.
- **Marking.** A refusal of the proxy itself carries `X-Fundus-Way-Out-Error: <code>`; an answer of the target never
  does.
- **Access log.** One entry per call with method, host, status, duration and tenant, and never the path or the query.

`durations.forwardTimeout` limits how long a call may stand still before the answer begins (an upload that moves does
not), `durations.forwardIdleTimeout` the silence of a streamed answer.

A server whose name has several addresses is tried at one after the other, each for up to 2 seconds
(`src/forwarding/OUTSIDE_CONNECT_OPTIONS.ts`), so a single lost packet does not end the call. The same holds for the servers of
tenants that the proxy calls itself, such as [customer services](#customer-services).

## Certificate authorities of addresses

A server outside the installation often has a certificate of a private authority. A service of the installation registers
that authority for the `https` origin of the server with `service-platform`
(`/api/platform/v1/address-certificate-authorities`), and the [way out](#way-out) and the [module proxy](#module-proxy)
then check the server's certificate against it, and against no other authority (`src/transport/createAddressAuthorities.ts`;
note "Proxy", Certificate authorities of customers):

- **What it counts for.** Calls of the tenant it was registered in, by whichever service, to exactly the scheme, host and
  port. Another port, another host, another tenant and the address a redirect names get nothing from it. A call that
  names a customer service uses the authority of that service's registration instead.
- **Blocked addresses.** The service can block the origin, and the platform counts it as blocked while the tenant has the
  product of the service disabled. Every call of the tenant to it is then `502` `outbound_address_blocked` before the proxy
  connects, also one that names a customer service. The platform refuses the admission of customer services and proxy routes
  there itself.
- **What stays.** Certificate and host name are always checked, and nothing switches that off. The tenant's client
  certificate is presented as before, and the address guard refuses a registered origin like any other.
- **Lookup.** `POST /_internal/address-certificate-authorities` with `{ tenantId, origin }` over mutual TLS with the
  proxy's certificate and `X-Fundus-Admission: 1`. It needs `tls`: without it only the public authorities count and no address is
  blocked here. While
  the platform does not answer, a call to an `https:` address is `502` `bad_gateway`; it never goes on with the public
  authorities instead.
- **Cache.** The answer, also that there is no authority, is kept in the Valkey of `valkey.url` per tenant and origin for
  one minute from when it was asked for. Before `service-platform` commits a change it sets a marker for the tenant for
  two minutes; while it stands nothing cached is used, so a change counts from the next call on. Without `valkey.url`, or
  while Valkey does not answer, the platform is asked for every call. Only when `service-platform` cannot write the
  marker, or a product is removed from the configuration of the installation, a cached answer counts for up to a minute.

## Rate limits

The proxy counts every request it forwards to a service (note "Proxy", Responsibilities): an operation of the
platform, a call to a product, a customer service or a proxy route. It does not count its own `/health/*` and
`/version`, the host page, the files of modules and requests it refuses before it knows the service (an unknown host,
a suspended tenant); what it refuses at the [address of a service](#refused-requests) counts. It counts per window of `durations.rateLimitWindow` (1 minute):

| Caller                                                                                                                                                                                           | Limits                                                                                                 |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| a session or token the proxy exchanged for a JWT (every operation of the platform that takes a JWT, every admitted call)                                                                         | `rateLimits.perTenant` per tenant (none for an operator) and `rateLimits.perCredential` per credential |
| every other request: no credential, one that authenticates nobody, the sign-in, the token endpoint and the other operations of the authorisation server, a call the platform's admission refuses | `rateLimits.perClient` per client address                                                              |

A client address is the whole IPv4 address, but of IPv6 the /64 network (`clientNetworkOf` of
[`@fundusstack/server-sdk/http`](../../packages/server-sdk/README.md#http)): one connection usually has a whole one and could take a new address
for every request. An IPv4 address in IPv6 form counts as IPv4. Who holds more networks, such as a /48, has a limit for each.

So users behind one company address do not share a limit once they are signed in. The limit of sign-ins per email
address stays in `service-platform`, which knows the address. Every service has counters of its own, the platform
(`platform`), each product, customer service (`x-<name>`) and proxy route by the slug of its service, and
`rateLimits.services.<slug>` sets other limits for one of them. A credential is counted by its hash, never by itself.

Every answer within the limits carries `RateLimit-Policy` with the limits that apply (`"tenant";q=6000;w=60,
"credential";q=600;w=60`) and `RateLimit` with what is left of each and the seconds until its window ends
(`"tenant";r=5999;t=60, "credential";r=599;t=60`, draft-ietf-httpapi-ratelimit-headers); an answer that brings its
own `RateLimit`, such as the platform's `429` for too many sign-ins, keeps it. Beyond a limit the proxy answers
`429` `rate_limited` with `Retry-After` and both headers itself (policy § 8.8 (4)), without forwarding the request.

The counters live in the Valkey of `valkey.url`, so every replica counts against the same limits; a window starts with
its first request and its key ends with it. A Valkey that does not answer counts nothing: the request goes on without
the headers, and a warning is logged, so that the installation stays reachable. Without `valkey.url` every replica
counts in its own memory.

The key of a counter per client holds the address or network, which is personal data. It exists only in Valkey, or the memory of the
replica, until the window ends, and is never logged: an error of Valkey is logged without its message and command.

### Refused requests

At the [address of a service](#addresses-of-single-services) every request the proxy refuses with `404` counts per
client address, with the headers `RateLimit` and `RateLimit-Policy` (`"refused";q=120;w=60`); beyond the limit it is `429`. The
limit is the `perClient` of the service, but the counter is another one than that of the served requests. Why, with
`perClient: 120`, a page that asks 20 times a minute and at worst a preflight for each (40 requests a minute):

| Behind one address, in one minute                      | One counter for both                       | A counter of its own                    |
| ------------------------------------------------------ | ------------------------------------------ | --------------------------------------- |
| two such pages, and somebody opens the address by hand | 82 of 120 (`/` and `/favicon.ico` are two) | 80 of 120 served, 2 of 120 refused      |
| three such pages, and one `404`                        | 121: somebody gets `429`                   | 120 of 120 served, 1 of 120 refused     |
| a scanner that tries 1,000 paths                       | everybody gets `429` until the window ends | the scanner gets `429`, the pages go on |

The price is that one client address can cause twice the limit, 240 answers a minute before `429`, and the half that is refused
never reaches the service. Whoever sends many _served_ requests still uses up the limit of the others behind the
same address: no limit per address can tell them apart.

Refusals elsewhere do not count: an unknown host, a suspended tenant, a module file without a session. A `429` there would
cost as much as the answer it replaces, since the work, the lookup of the host or of a made-up session, comes before the
refusal. Refusing the lookup of the host itself would shut out everybody behind the same address, because the proxy asks again for every host after
`durations.tenantCache`. While the platform cannot say which service an address leads to, `/health/*` and `/version` there
count under the host, with the general `rateLimits.perClient`. A path that cannot be decoded (`/%zz`) is `400` before the proxy
does anything, so it counts nowhere.

## Latency

A forwarded request to a local echo server (Node 24, one process each, keep-alive) took 0.12 ms at the median and 0.46 ms
at p99 through the proxy, against 0.03 ms and 0.08 ms direct: about 0.1 ms added at one request at a time, about
0.3 ms at eight at once. A call to a product adds one more hop, the admission at `service-platform`. The CI
measurement is FUN-165.

## Configuration

The section `proxy` of `fundus.config.yaml` (`FUNDUS_CONFIG`, see `fundus.config.yaml` in this folder):

| Key                                 | Default | Meaning                                                                                                                                                                |
| ----------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `platformUrl`                       | —       | Base URL of `service-platform`, e.g. `http://platform:3000`                                                                                                            |
| `appPlatformUrl`                    | —       | Base URL of `app-platform`, e.g. `http://app-platform:8080` ([Host page](#host-page))                                                                                  |
| `valkey.url`                        | —       | The platform's Valkey; without it no exchanged JWT is cached and every replica counts its own rate limits                                                              |
| `logLevel`                          | `info`  | Minimum level of the JSON log lines                                                                                                                                    |
| `http.trustedProxies`               | `[]`    | Addresses, or networks in CIDR notation, whose `X-Forwarded-For` names the client                                                                                      |
| `durations.forwardTimeout`          | `30s`   | Time for status and headers of an answer (at most `4m`)                                                                                                                |
| `durations.forwardIdleTimeout`      | `1m`    | Silence that closes a streamed answer but SSE (at most `4m`)                                                                                                           |
| `durations.eventStreamIdleTimeout`  | `75s`   | Silence that closes server-sent events (at most `4m`)                                                                                                                  |
| `durations.revocationCheck`         | `5s`    | How often an event stream checks whether its credential is revoked                                                                                                     |
| `durations.tenantCache`             | `5s`    | How long what a host is stays cached; `0ms` asks every time                                                                                                            |
| `durations.serviceDocumentRefresh`  | `1m`    | How long the document of a [service with an address of its own](#addresses-of-single-services) is used before it is read again                                         |
| `durations.serviceDocumentMaxAge`   | `15m`   | How old it may get while it cannot be read; then nothing is served at the address                                                                                      |
| `durations.rateLimitWindow`         | `1m`    | The window of the [rate limits](#rate-limits) (at least `1s`)                                                                                                          |
| `rateLimits.perTenant`              | `6000`  | Requests per tenant, window and service                                                                                                                                |
| `rateLimits.perCredential`          | `600`   | Requests per session or token, window and service                                                                                                                      |
| `rateLimits.perClient`              | `600`   | Requests without a credential that authenticates anybody, per client address (IPv6: /64 network), window and service; at the address of a service as many refused ones |
| `rateLimits.services.<slug>`        | `{}`    | `perTenant`, `perCredential` and `perClient` of one service, over the ones above                                                                                       |
| `durations.readinessTimeout`        | `2s`    | Time `service-platform` and `app-platform` have to answer the readiness check                                                                                          |
| `telemetry`                         | —       | OTLP export (off) and the Prometheus endpoint (`9464`; a taken port stops the start), as in `service-platform`                                                         |
| `tls`                               | off     | Mutual TLS to the platform and the products ([above](#mutual-tls))                                                                                                     |
| `wayOut.port`                       | —       | Port of the [way out](#way-out); required                                                                                                                              |
| `wayOut.host`                       | all     | Address it listens on                                                                                                                                                  |
| `wayOut.clusterNetworks`            | —       | Networks of the installation's cluster, never reached; required                                                                                                        |
| `wayOut.blockedNetworks`            | `[]`    | Further addresses and networks never reached                                                                                                                           |
| `wayOut.shouldBlockPrivateNetworks` | `false` | Whether all private networks are blocked too                                                                                                                           |
| `wayOut.nat64Prefixes`              | `[]`    | NAT64 `/96` prefixes of the installation, checked as IPv4                                                                                                              |

## Tests

The proxy's own features (`features/`, Cucumber) run against the image built from its Dockerfile:

```bash
pnpm --filter @fundusstack/service-proxy test:features
pnpm --filter @fundusstack/service-proxy test:smoke      # the @smoke scenarios only
FEATURES=features/credentialForwarding.feature pnpm --filter @fundusstack/service-proxy test:features
```

`scripts/runFeatures.ts` builds the images of `service-proxy` and `app-platform` (or uses the ones named in
`SERVICE_PROXY_IMAGE` and `APP_PLATFORM_IMAGE`), runs Cucumber in one worker and removes the images it built. The
hooks (`test/support/hooks.ts`) start, once per run and on a network of their own, Valkey, the `app-platform` image
(the host page), a stub platform and the proxy in front of them, without TLS. The stub platform
(`test/containers/stubPlatform.mjs`, a server of the test's own in a container) answers the proxy's address lookups
and token exchanges, serves the platform's OpenAPI document and records what the proxy sends, so the scenarios check
the forwarded credentials (`credentialForwarding.feature`) and which host a request is for (`requestTarget.feature`). In the
same container runs a stub service with an address of its own (`stubService.mjs`), for what reaches it and what does not
(`serviceAddresses.feature`). `endedDemo.feature` checks the pages of ended demos and suspended tenants. The proxy has no OpenAPI document of its own yet, so its
scenarios carry no `@operation` tags and `features:check` does not cover it.

The Cucumber features of `service-platform` run through the proxy too: the test environment starts the platform on a
port of its own and the proxy on the public port, and every scenario sends its requests to the proxy
(`apps/service-platform/features/flows/productProxy.feature` covers product calls, server-sent events, an MCP call over
Streamable HTTP and timeouts; `tenantHosts.feature` and `suspendedTenant.feature` the addresses; `internalMtls.feature` a proxy and a platform with mutual TLS; `wayOut.feature` the way
out; `customerServiceProxy.feature` the customer services and the addresses they must not have; `proxyRouteProxy.feature` the proxy routes; `credentialExchange.feature` the exchange against the real platform).

## Commands

```bash
pnpm --filter @fundusstack/service-proxy build
pnpm --filter @fundusstack/service-proxy start
docker build -f apps/service-proxy/Dockerfile -t service-proxy .
```
