# @fundusstack/server

The HTTP layer of a Fundus service on Nitro file routing and h3:
the Nitro middlewares and error handler, the route middleware of an
operation, the input readers and the response writer of route files, the
JSON:API layer, health and version, the authentication of a product
with the platform JWT, and the `Idempotency-Key` store in Valkey.

Routing, validation with zod, middleware order and the OpenAPI document
are Nitro and h3 features; this package only adds what every Fundus
service answers the same way (trace context, error formats,
`Idempotency-Key`, JSON:API). Every building block takes the application
context of the event from the service (`applicationOf`).

The sections below list the functions. The types next to them are the
application context (`IServerApplication`, `IHttpApplication`, `IServerSettings`,
`IBuildInfo`, `IReadinessCheck`, `IRequestFields`, `ITraceContext`), the
idempotency store (`IIdempotencyStore`, `IIdempotencyRecord`), outbound connections
(`IAddressGuard`, `ICreateAddressGuardArgs`, `ICreateAgentArgs`, `IProtectedAddressGuard`,
`ICreateProtectedAddressGuardArgs`), telemetry
(`ITelemetry`, `ITelemetryConfig`), the platform JWT (`IPlatformCaller`,
`IPlatformJwtClaims`, `IPlatformJwtVerifier`), the JSON:API documents
(`IResourceDocument`, `ICollectionDocument`, `IErrorDocument`, `IListQuery`,
`IListPage`, `ICursorPage`, …) and the inputs of each function.

## Application context

A service creates its application context once at start (in its Nitro
plugin) and extends `IServerApplication`:

| Field              | Purpose                                                                                                                      |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| `logger`           | The service logger; every request gets a child with `traceId` and `spanId`                                                   |
| `build`            | `IBuildInfo` reported by `/version`                                                                                          |
| `readinessChecks`  | `IReadinessCheck`s run by `/health/ready`                                                                                    |
| `idempotencyStore` | `IIdempotencyStore` shared by every replica (`createValkeyIdempotencyStore`; `createMemoryIdempotencyStore` for one)         |
| `server`           | `IServerSettings`: `shouldValidateResponses`, `trustedProxies`, `oauthErrors` (the OAuth codes)                              |
| `telemetry`        | `ITelemetry` of `createTelemetry`: request spans and metrics (optional; without it requests are neither traced nor measured) |

`IHttpApplication` is the part the middlewares read (logger, idempotency
store, `server`).

## Errors

Every function of this package that can fail returns an `IResult` of `@fundusstack/platform-sdk/core` (07 Code style § 7.10);
none throws. Its error is a `IRequestError`: an `IError` (`code` of the registry, `detail`, `source`, `cause`) with
what a response needs beyond one error object (`errors`, one error object each; `headers`; `log`, fields of the log
entry of a server error). The response has the status of `ERROR_CODES[code]`.

A file route or a Nitro middleware of the service throws a failure with `toHttpError(error)`, the `HTTPError` of h3
that the error handler answers in the route's error format:

```ts
const query = await readValidatedQuery(event, { schema: thingQuerySchema });
if (!query.isOk) throw toHttpError(query.error);
```

The error handler also answers a thrown `Error` with a registry code, `status` and `details` (the deprecated
`FundusError` of `core`) until every service returns `IResult`.

## Nitro middlewares and error handler

| Export                          | Kind                    | Purpose                                                                                                            |
| ------------------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `createRequestFieldsMiddleware` | Nitro middleware, first | Trace context, request logger, client address and URL; `traceresponse` on the response                             |
| `createErrorMiddleware`         | Nitro middleware        | Answers every error of the routes with the response of `createErrorHandler`, so h3 prints none                     |
| `createErrorHandler`            | Nitro `errorHandler`    | Any error in the route's error format (JSON:API by default, OAuth, HTML), with `traceresponse`; logs server errors |
| `toHttpError`                   | function                | The `HTTPError` a route or a middleware of the service throws for a `IRequestError`                                |
| `readRequestFields`             | function                | The request fields of an event, for the request context a service passes to its handlers; `internal` without them  |

```ts
// src/middleware/01.requestFields.ts
export default defineMiddleware(createRequestFieldsMiddleware({ applicationOf: readApplicationContext }));
// src/middleware/02.errors.ts
export default defineMiddleware(createErrorMiddleware({ applicationOf: readApplicationContext }));
// src/errorHandler.ts (nitro.config.ts: errorHandler: "./src/errorHandler.ts")
const handleError = createErrorHandler({ applicationOf: readApplicationContext });
export default defineErrorHandler((error, event) => handleError(error, event as H3Event));
```

The request state and the caller of a product request live in the event's context under keys that the package
adds to h3's `H3EventContext` (`fundusRequestState`, `fundusPlatformCaller`); read them with `readRequestFields`
and `readPlatformCaller`.

The error middleware comes after the request fields middleware, which reads the status of the error response it
returns. A service writes no access log: only `service-gateway` does, one entry per request it forwards, with the path
template of the operation (policy § 10.4 (1), § 10.6 (2)). A service's own Nitro middlewares and route middleware (tenant, authentication, rate limits,
proxy) are h3 `Middleware`s (`import type { Middleware } from "nitro/h3"`).

## Route middleware of an operation

| Export                 | Order | Purpose                                                                                                                                                                                                                                                                                                                       |
| ---------------------- | ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `describeOperation`    | first | Records the `operationId` of `defineRouteMeta`, the `IErrorFormat` and the limit of the request body (`maxBodyBytes`) for the error log, the error handler, the readers of the body and idempotency                                                                                                                           |
| `runIdempotentRequest` | later | `Idempotency-Key`: replay, `422` reused, `409` in use, `413` for a body above the limit of the operation; scoped by `scopeOf` and the `operationId`; `replay: "conflict"` keeps no response (secrets) and answers a retry with `409`; `fingerprintKeyOf` makes the stored fingerprint an HMAC, for bodies that carry a secret |
| `respondToOperation`   | last  | `406` for `Accept`; writes the handler's `IOperationResult` (media type, headers, cookies, `ETag`); validates it if on                                                                                                                                                                                                        |

`describeOperation` is a middleware. `runIdempotentRequest(event, next, input)` and `respondToOperation(event, next,
input)` return an `IResult`, so a route runs them in a middleware of its own that throws the failure with
`toHttpError` (see the example under product authentication). `respondToOperation` comes after `Idempotency-Key`, so the stored
response is the written one. With `server.shouldValidateResponses` on (tests), a
result with an undocumented status or a body that does not match its
`IResponseDefinition` is a `500` `invalid_response` that names the problem
in the log.

## Log entries

Behind a trusted proxy (`server.trustedProxies`: addresses, or networks in CIDR notation such as `10.0.0.0/8`), the client address is the last address of `X-Forwarded-For` that is
not a trusted proxy, and the scheme of `IRequestFields.url` is that of `X-Forwarded-Proto` (`http` or `https`): the
proxy, such as `service-gateway` over mutual TLS, knows the scheme the client used. Both headers of any other peer are
ignored.

The error handler logs every server error (`5xx` but `501`) once, as `request failed` with `code`, `operationId`
and `error` (the `name`, `code` and stack trace of the cause); client errors are not logged. A function that throws
does not log. `IRequestFields.logger` carries `traceId` and `spanId` and, once whatever authenticates
the request calls `IRequestFields.identifyCaller({ sub, tenantId, act })`, also those; loggers already taken from the
fields see them too. `authenticateProductRequest` calls it.

Everything a service writes goes through its logger, as JSON lines on stdout (policy § 10.2 (2)). Three parts of
Nitro print on their own and are turned off:

- `logProcessErrors({ nitroApp, logger })`, called first in the service's Nitro plugin, logs an unhandled rejection or
  uncaught exception at `error` (`unhandled rejection`, `uncaught exception`, with `error`), and stops h3 from printing
  an error before it reaches the error handler. The process keeps running, as with Nitro's handlers.
- Nitro's own handlers of both, which print the whole error, are replaced in `nitro.config.ts`.
- srvx, Nitro's HTTP server, prints its start and stop lines unless its options say `silent`; the plugin logs
  `service started` and `service stopping` instead.

```ts
// nitro.config.ts
export default defineConfig({
  serverEntry: false,
  virtual: {
    "#nitro/runtime/error/hooks": "export function trapUnhandledErrors() {}",
    "#nitro/virtual/server-entry": `export const serverEntryOptions = { silent: true };
export const serverEntryExports = {};
export const builtinWorkerExports = {};`,
  },
});
// src/plugins/application.ts
export default definePlugin((nitroApp) => {
  logProcessErrors({ nitroApp, logger });
  // …
});
```

## Input readers

| Export                     | Purpose                                                                                                                                                                                                                                                                         |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `readValidatedPath`        | The path parameters, URL-decoded; a parameter that does not match is `404` `not_found`                                                                                                                                                                                          |
| `readValidatedQuery`       | Query with JSON:API `400`s (undeclared parameter, one error per issue); a repeated parameter counts with its last value                                                                                                                                                         |
| `readValidatedHeaders`     | The documented headers (lower-case keys): `428` for a missing required `If-Match`, `400` with `source.header`                                                                                                                                                                   |
| `readValidatedRequestBody` | `415` for another media type, `400` with `source.pointer` (or the route's `validationError`, e.g. OAuth codes), `413` above the limit of the operation                                                                                                                          |
| `readRequestText`          | The body as text, `413` `request_too_large` above the `maxBodyBytes` of `describeOperation` (1 MiB by default), counted as the bytes arrive; `shouldKeepBody` reads a copy, for a middleware before the handler. Read a whole body only with this or `readValidatedRequestBody` |

The readers take zod schemas, which coerce strings themselves
(`z.coerce.number()`, `z.stringbool()`), and return an `IResult`. A handler returns an
`IOperationResult` (`createResourceResult`, …).

```ts
export default defineHandler({
  middleware: [
    describeOperation({ operationId: "getThing" }),
    async (event, next) => {
      const response = await respondToOperation(event, next, {
        responses: { "200": thingResponse },
        applicationOf: readApplicationContext,
      });
      if (!response.isOk) throw toHttpError(response.error);
      return response.value;
    },
  ],
  handler: async (event) => {
    const path = await readValidatedPath(event, z.object({ id: thingIdSchema }));
    if (!path.isOk) throw toHttpError(path.error);
    const query = await readValidatedQuery(event, { schema: thingQuerySchema });
    if (!query.isOk) throw toHttpError(query.error);
    const fieldsets = parseFieldsets(query.value);
    return createResourceResult({ status: 200, resource: await readThing(path.value.id), fieldsets });
  },
});
```

## Telemetry

OpenTelemetry for every service. A service adds the
`telemetry` key to its section of `fundus.config.yaml`
(`telemetryConfigSchema`) and creates the telemetry once in its
application context:

```ts
const telemetry = createTelemetry({ config: config.telemetry, build, logger });
// on shutdown: await telemetry.shutdown();
```

| Key                   | Default   | Purpose                                                                                                                                                             |
| --------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `otlp.endpoint`       | (off)     | Base URL of the collector's OTLP/HTTP receiver (no credentials, query or fragment); traces and metrics are exported as JSON; `https` when headers carry credentials |
| `otlp.headers`        | `{}`      | Headers of every export; secrets as `${env:NAME}`                                                                                                                   |
| `otlp.exportInterval` | `10s`     | How long spans are batched and how often metrics are pushed (above 0, at most 24d)                                                                                  |
| `otlp.sampleRatio`    | `1`       | Share of new traces that are sampled; a caller's decision is kept                                                                                                   |
| `prometheus.port`     | `9464`    | Port of `GET /metrics`, never the service port; the endpoint is always on (policy § 10.2 (1))                                                                       |
| `prometheus.host`     | `0.0.0.0` | Address the endpoint listens on; `127.0.0.1` on a developer's machine                                                                                               |

With `telemetry` in the application context, `createRequestFieldsMiddleware`
runs every request in a server span:

- the span continues the caller's W3C `traceparent` (the platform proxy's
  span) or starts a new trace, and keeps the caller's sampling decision;
- its ids are the request's `ITraceContext`, so the log lines (`traceId`),
  `traceresponse` and `formatTraceparent` for outgoing calls all name it;
- it is named after the `operationId` of `describeOperation` (the method
  when no route matched) and carries `http.request.method`, `url.scheme`,
  `server.port` (the local port the request arrived on),
  `http.response.status_code`, `http.route` and, for statuses of
  500 and above, `error.type` and an error status. `http.route` is the
  path template of the operation as the OpenAPI document writes it
  (`/api/<slug>/v1/users/{id}`, from h3's matched route `/users/:id`), set
  only for a route with `describeOperation`;
- it has no `url.path` or query: paths carry caller-controlled values (ids,
  product paths behind the proxy) that must not leave the process;
- it ends when the route has returned its response; the time a streamed
  body (an event stream, a proxied download) takes is not part of it.

Every request is recorded in the histogram `http.server.request.duration`
(seconds) with method, status, `server.port`, `http.route` and `error.type`. On
the Prometheus endpoint it is `http_server_request_duration_{count,sum,bucket}`
with the labels `http_request_method`, `http_response_status_code`,
`server_port`, `http_route` and `error_type`: request count, duration and server
errors per route. `server_port` keeps the servers of one service apart, such
as the public port and the way out of `service-gateway`. Unknown methods are counted as `_OTHER`.

Work outside a request runs in a span of its own with `runInSpan`
(policy § 10.7 (4)): a round of a background job, the handling of an event
or other message, a delivery. With `traceparent`, such as the one an event
carries, the span continues that trace as its child and links to it
(§ 10.7 (3)); without, it starts a new one. The work gets the span's
`ITraceContext` to log and to send as `traceparent` (`formatTraceparent`)
with the calls it makes inside the installation; a rejection or a failed
`IResult` marks the span failed. A service that receives an event links
its handling the same way:

```ts
await runInSpan(
  application.telemetry,
  { name: "handle event", kind: "consumer", traceparent: event.traceparent },
  (trace) => handle(event, { trace }),
);
```

Without telemetry (`undefined`) the work still gets trace ids that continue
`traceparent`, but no span is recorded.

A product registers its own metrics on `telemetry.meter`; they appear on
the Prometheus endpoint and in the OTLP export next to the request metrics.
Their attributes become Prometheus labels: use a small, fixed set of
values, never ids, names or other personal data:

```ts
const toolCalls = application.telemetry.meter.createCounter("mcp.tool.calls");
toolCalls.add(1, { "mcp.outcome": "success" });
```

The Prometheus endpoint has no authentication and serves the metrics of
every tenant of the installation. It is on by default on port 9464 of every
address, so Prometheus can scrape every replica: never publish that port with
the API, and limit who reaches it (a network policy) to Prometheus. Nothing is registered with the global OpenTelemetry API, so several
services or tests in one process stay apart. A port the endpoint cannot
listen on (one that is taken) is logged at `error` and ends the process with
exit code 1, as a taken service port does: a service without its metrics does
not start. `telemetry.prometheusUrl` resolves to the endpoint's URL once it
listens.

## Health and version

`handleLiveness`, `handleReadiness` (`{ readinessChecks, logger }`) and
`handleVersion` (`{ build }`) answer `GET /api/<slug>/v<N>/health/live`,
`…/health/ready` and `…/version` (policy 08 § 8.2 (3)) as file routes of
the service, as JSON:API documents with `Cache-Control: no-store` and the
`ETag` of the resource:

| Handler           | `200`                                                                    | Otherwise                                                                                                                                              |
| ----------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `handleLiveness`  | `health-checks` `live`, `status: "pass"`                                 |                                                                                                                                                        |
| `handleReadiness` | `health-checks` `ready`, `status: "pass"` and every check under `checks` | `503`: one error `unavailable` per failing check, every check in `meta.checks`; each failure is logged at `warn`, a rejection's message is never shown |
| `handleVersion`   | `versions` named by the build: `name`, `version`, `apiVersions`          |                                                                                                                                                        |

## JSON:API and HTTP helpers

`createResourceDocument`, `createResourceResult`, `createCollectionDocument`,
`readListPage`, `pageRowsInMemory`, `encodeCursor`, `decodeCursor`,
`parseSort`, `parseFilters`, `parseInclude`, `parseFieldsets`,
`applySparseFieldsets`, `splitList`, `computeEtag`, `checkIfMatch`,
`checkDocumentId`, `jsonApiMediaType`, `readCookie`, `serializeCookie`,
`readBearerToken`, `formatTraceparent`, `clientNetworkOf`.

`clientNetworkOf(clientAddress)` is what a limit per client address counts by: the IPv4 address, also of one in IPv6
form, or the /64 network of an IPv6 address, which one connection usually has to itself. It is as personal as the
address, so it is never logged.

`readListPage` reads a keyset page through `readRows`, which may return a
result when reading can fail. `filterListRows` is such a `readRows` for a
list whose visible rows cannot be named up front, e.g. a tenant-filtered
page plus a bulk permission check: it reads chunks along the cursor, each
after the last row read, keeps the rows `isKept` lets through, and stops
once the page is full or no rows are left. The first chunk is the size of
the request; each further one doubles, up to `maxChunkSize` (1000). Rows it
leaves out are skipped the same way on every page, so the pages stay
complete and stable.

## Streaming

`limitIdleTime(stream, { idleTimeoutMs })` relays a byte stream (a proxied
answer, server-sent events) without a limit on its total length: it fails
with a `TimeoutError` and cancels the source only when the source stays
silent for `idleTimeoutMs`. It reads a chunk only when its reader asks for
one (backpressure, nothing buffered), and cancelling it, as the server
does when the client goes away, cancels the source. An `idleTimeoutMs` outside
1 to 2³¹ − 1 is clamped to that range.

## Outbound connections

A service that calls URLs configured by its users (upstream servers, a
target system's OAuth endpoints) guards those connections against
server-side request forgery with `createAddressGuard`:

| Export                        | Purpose                                                                                                                                                                                                                                                 |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `alwaysForbiddenNetworks`     | Never reached: link-local with the cloud metadata endpoints (`169.254.0.0/16`, `fe80::/10`, `fd00:ec2::254`), the metadata services outside link-local (`fd20:ce::254`, `100.100.100.200`, `192.0.0.192`, `168.63.129.16`), loopback, `0.0.0.0/8`, `::` |
| `createAddressGuard`          | `IAddressGuard` refusing those and the product's `forbidden` addresses or networks; `isLoopbackAllowed` for development and tests; `invalid_config` for an entry that is no address or network                                                          |
| `resolveHostAddresses`        | Every address of some hosts, for `forbidden` (the service's own database, cache and the platform's internal API)                                                                                                                                        |
| `createProtectedAddressGuard` | `IProtectedAddressGuard`: `current(signal?)` is an `IAddressGuard` that also refuses `protectedHosts`, resolved at start and periodically                                                                                                               |

`IAddressGuard` has `isForbidden(address)`, `checkHostAllowed(hostname)`
(IP literals), `lookup` (for `net.connect`: forbidden addresses are removed
before the connection picks one) and `createAgent({ protocol, ...agentOptions })`,
an `http.Agent` or `https.Agent` whose every connection is checked on the
exact address dialled, so DNS rebinding between a check and the connection
is not possible. `guardAgent(agent)` does the same to an agent made
elsewhere, such as one that presents a client certificate; pass it before
its first request. A refused connection fails with an `Error` with the code
`outbound_address_forbidden` (`502`); `current(signal?)` of a `IProtectedAddressGuard` is an `IResult`, with
`outbound_guard_unavailable` before the protected hosts are first resolved. IPv4 written as IPv6 (`::ffff:…`,
`::ffff:0:a.b.c.d`, `::a.b.c.d`, `64:ff9b::…` and the installation's own `nat64Prefixes`, as
`/96` networks) is checked as IPv4. Private networks are not refused: a
product that must reach internal systems leaves them to the customer's
firewalls. When the forbidden addresses change, create a new guard and new
agents, so pooled sockets checked against the old list are dropped.

`createProtectedAddressGuard({ protectedHosts, refreshIntervalMs, onResolveFailed, onChanged, ...guardInput })`
keeps that up to date: one resolution at a time (60 s by default), callers
get the last complete snapshot, a host that fails to resolve keeps its last
known addresses, and a change yields a new guard. Before every protected
host has been resolved once, `current` waits (abortable with `signal`) and
then fails with `outbound_guard_unavailable` (`503`) rather than letting a
request out unchecked. With `isLoopbackAllowed`, protected addresses on
loopback are allowed too.

```ts
const guard = createAddressGuard({ forbidden: await resolveHostAddresses(["postgres", "valkey"]) });
const agent = guard.createAgent({ protocol: "https:", keepAlive: true });
https.request(url, { agent }, onResponse);
```

## The way out

A service connects to no URL a tenant entered: it calls it through
`service-gateway` (policy § 9.5 (6)). The gateway refuses blocked networks,
loopback, cloud metadata addresses and the installation's own networks,
presents the tenant's client certificate when the server asks for one, and
writes an access log with the host of the call. Other private addresses are
reached unless the installation blocks them, or the call sets
`shouldRefusePrivateNetworks` (for a URL someone without an account entered; the
gateway then also presents no client certificate). A call to the server of a
customer service names its slug in `customerService`: the gateway then also
trusts the certificate authority of that service's registration in the
caller's tenant, and refuses a URL outside the registered origin.

```ts
const send = createWayOutFetch({
  wayOutUrl: "https://gateway:3001",
  token: async () => jwtFor(tenantId), // client_credentials with audience=gateway; cache it
  fetch: internalFetch.fetch, // createMtlsFetch, when the installation uses mutual TLS
});
const answer = await send("https://mcp.customer.example/mcp", {
  method: "POST",
  headers: { authorization: `Bearer ${targetToken}` },
  body: stream,
  signal,
});
```

| Export              | Purpose                                                                                                                                                                                       |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `createWayOutFetch` | `IWayOutFetch`: `(url, { method, headers, body, signal, redirect, shouldRefusePrivateNetworks, customerService })` to the target's `Response`, or why there is none (`IError`)                |
| `WAY_OUT_AUDIENCE`  | `gateway`, the `aud` of the JWT with which a service calls the way out                                                                                                                        |
| `WAY_OUT_HEADERS`   | `x-fundus-url` (the URL to call), `x-fundus-private-networks` (`refuse`), `x-fundus-customer-service` (a slug) and `x-fundus-way-out-error` (marks a refusal of the gateway), for the gateway |

Headers, credentials included, reach the target unchanged, and request and
answer are streamed. No redirect is followed: it is returned as the answer
(`redirect: "manual"`, the default) or fails with
`upstream_redirect_refused` (`redirect: "error"`); a service that follows one
makes a new call, which is checked like the first. A refusal of the gateway
is an error with its code (`outbound_address_forbidden`, `unauthenticated`,
`bad_gateway`, `gateway_timeout`), so an error answer of the target stays a
`Response`.

## Certificate authorities of addresses

`addressAuthorityKeysOf({ tenantId })` gives the Valkey keys that `service-gateway` and `service-platform` share for the
certificate authorities services register for addresses (`IAddressAuthorityKeys`): `cacheOf(origin)` holds the
platform's answer for `ADDRESS_AUTHORITY_CACHE_MS` from when it was asked for, and `changed` is set for
`ADDRESS_AUTHORITY_CHANGE_MS` before a change is committed. While it is set, nothing cached for the tenant is used.

## Idempotency stores

| Export                         | Purpose                                                                                                                                                                                                         |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `createValkeyIdempotencyStore` | `IIdempotencyStore` in Valkey for several replicas: `SET … NX` claims a key, records expire at `expiresAt`; `invalid_config` for a `service` that is no slug; a stored value that is no record is `unavailable` |
| `createMemoryIdempotencyStore` | `IIdempotencyStore` in the memory of one process                                                                                                                                                                |

`createValkeyIdempotencyStore({ valkey, service })` takes any client with
the `IIdempotencyValkey` commands (`set`, `get`, `del`), such as an
`iovalkey` or `ioredis` client, so this package does not depend on a
driver. Keys are `fundus:idempotency:<service>:<key>`: `service` (e.g. the
product slug) keeps the records of services that share one Valkey apart.

## Product authentication with the platform JWT

A product accepts only the JWT the platform mints for every forwarded
request, an RFC 9068 access token, and takes the tenant and the principal
only from it.

| Export                       | Purpose                                                                                                                                                    |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `createPlatformJwtVerifier`  | Creates a `IPlatformJwtVerifier` for the configured platform (`ICreatePlatformJwtVerifierArgs`); never throws, returns `valid`, `invalid` or `unavailable` |
| `authenticateProductRequest` | `401` `unauthenticated` without a valid platform JWT, `503` `platform_unavailable` without a JWKS; else sets and returns the `IPlatformCaller`             |
| `readPlatformCaller`         | The `IPlatformCaller` of the request: `sub`, `tenantId`, `act`, `clientId`                                                                                 |

What the verifier checks:

- **Keys only from the configured platform.** The JWKS is read from
  `<platformUrl>/api/platform/v1/auth/oauth/jwks`, never from a URL in the
  token. `platformUrl` is required; the platform serves
  the JWKS only on its operator address and tenant addresses, so another address (such
  as one inside the cluster) must reach it with one of them as `Host`. The keys are
  cached for `jwksMaxAgeMs` (default 5 minutes, at most the platform's
  `durations.jwksMaxAge`, so rotated keys overlap the cache, G-0012 §4) and
  then read again, after a failed read at most once a second. An unknown
  `kid` reads them again at most once per `jwksRefreshIntervalMs` (default
  30 seconds). A read that fails or lists no usable RS256 key keeps the
  keys read before; once they are older than `jwksMaxAgeMs` and the JWKS
  cannot be read, every token is `unavailable`.
- **Issuer:** there is no tenancy mode; every tenant has an address of its
  own and its issuer is `https://<tenant-host>/`. `iss` must equal what
  `issuers.issuerOf(tenantId)` returns for the `tenantId` of the token, so
  the issuer of another tenant, or of a tenant the installation does not
  have, is `invalid`. When `issuerOf` rejects, the token is `unavailable`.
  A token without `tenantId`, the JWT of an operator, is `invalid` unless
  `issuers.operatorIssuer` is set and `iss` equals it. The middleware
  refuses it in any case, because a product serves only tenants.
- **Audience:** `aud` is required and must be exactly the product slug.
- **Token:** RS256 with a `kid`, `typ` `at+jwt`, at most 60 seconds between
  `iat` and `exp`, expired for at most 5 seconds, with `sub`, `client_id`
  and `jti`; `act.sub` names who acts for `sub`. No claim says what kind of
  principal `sub` is.

```ts
// at start (Nitro plugin)
const verifyPlatformJwt = createPlatformJwtVerifier({
  issuers: { issuerOf: async (tenantId) => (await tenants.read(tenantId))?.issuer },
  platformUrl: "https://fundus.example.com",
  audience: "gateway",
});
// in a route file
export default defineHandler({
  middleware: [
    describeOperation({ operationId: "createThing" }),
    async (event, next) => {
      const caller = await authenticateProductRequest(event, { verifierOf: () => verifyPlatformJwt });
      if (!caller.isOk) throw toHttpError(caller.error);
      const response = await runIdempotentRequest(event, next, {
        scopeOf: () => `${caller.value.tenantId}:${caller.value.sub}`,
        retentionOf: () => 86_400_000,
        storeOf: (event) => readApplicationContext(event).idempotencyStore,
      });
      if (!response.isOk) throw toHttpError(response.error);
      return response.value;
    },
    async (event, next) => {
      const response = await respondToOperation(event, next, {
        responses: { "201": thingResponse },
        applicationOf: readApplicationContext,
      });
      if (!response.isOk) throw toHttpError(response.error);
      return response.value;
    },
  ],
  handler: async (event) => {
    const body = await readValidatedRequestBody(event, { schema, contentType: jsonApiMediaType });
    if (!body.isOk) throw toHttpError(body.error);
    return createThing(readRequestContext(event), body.value);
  },
});
```

## Tests

`pnpm test` runs the tests in `test/`. They import the package only by its name
`@fundusstack/server`, as its consumers do. MSW plays the OTLP collector; the
agent of the address guard is tested against a local server, because the guard sits in its connection.
