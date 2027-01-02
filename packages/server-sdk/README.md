# @fundusstack/server-sdk

What a Fundus service runs on. Everything here is for Node.js and never for a browser; what a browser also needs is in
[`@fundusstack/platform-sdk`](../platform-sdk/README.md). The package has no root import: a service imports each part by
its own path.

| Import path                              | Contents                                                                                              |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| [`/http`](#http)                         | The HTTP layer of a service on Nitro: request fields, errors, input readers, JSON:API, telemetry      |
| [`/config`](#config)                     | Loads and validates a deployable's section of `fundus.config.yaml`                                    |
| [`/events`](#events)                     | The transactional outbox, its dispatcher and polling workers                                          |
| [`/webhooks`](#webhooks)                 | Standard Webhooks: signing, posting, verifying                                                        |
| [`/spicedb`](#spicedb)                   | A client for SpiceDB's HTTP API                                                                       |
| [`/secrets`](#secrets)                   | Envelope encryption, key management, the contract of secret sources, OAuth connections, log redaction |
| [`/mail`](#mail)                         | The contract of the mail service, its signed client, receiving a mail                                 |
| [`/mtls`](#mtls)                         | Mutual TLS: certificate authorities and certificates, servers and clients with rotation               |
| [`/static`](#static)                     | Static files of a build over mutual TLS: the images of hosts and modules                              |
| [`/approvals`](#approvals)               | Approval requests with four-eyes decisions                                                            |
| [`/pseudonymization`](#pseudonymization) | Pseudonyms for people in records and events                                                           |

The two open contracts are published as `/secrets/secretSource.v1.json` and `/mail/mailService.v1.json`; they are in
`openapi/`. Each path has its own module in `src/modules/`, and its tests are in `test/<path>/`. The tests import the
package only by its public paths, as its consumers do.

## `/http`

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

### Application context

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

### Errors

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

### Nitro middlewares and error handler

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
returns. A service writes no access log: only `service-proxy` does, one entry per request it forwards, with the path
template of the operation (policy § 10.4 (1), § 10.6 (2)). A service's own Nitro middlewares and route middleware (tenant, authentication, rate limits,
proxy) are h3 `Middleware`s (`import type { Middleware } from "nitro/h3"`).

### Route middleware of an operation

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

### Log entries

Behind a trusted proxy (`server.trustedProxies`: addresses, or networks in CIDR notation such as `10.0.0.0/8`), the client address is the last address of `X-Forwarded-For` that is
not a trusted proxy, and the scheme of `IRequestFields.url` is that of `X-Forwarded-Proto` (`http` or `https`): the
proxy, such as `service-proxy` over mutual TLS, knows the scheme the client used. Both headers of any other peer are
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

### Input readers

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

### Telemetry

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
as the public port and the way out of `service-proxy`. Unknown methods are counted as `_OTHER`.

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

### Health and version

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

### JSON:API and HTTP helpers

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

`createCollectionDocument` writes `total`, the number of resources of all pages,
into `meta.page.total`. Count only when the request asks for it, and only what
the caller may see.

### Streaming

`limitIdleTime(stream, { idleTimeoutMs })` relays a byte stream (a proxied
answer, server-sent events) without a limit on its total length: it fails
with a `TimeoutError` and cancels the source only when the source stays
silent for `idleTimeoutMs`. It reads a chunk only when its reader asks for
one (backpressure, nothing buffered), and cancelling it, as the server
does when the client goes away, cancels the source. An `idleTimeoutMs` outside
1 to 2³¹ − 1 is clamped to that range.

### Outbound connections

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

### The way out

A service connects to no URL a tenant entered: it calls it through
`service-proxy` (policy § 9.5 (6)). The proxy refuses blocked networks,
loopback, cloud metadata addresses and the installation's own networks,
presents the tenant's client certificate when the server asks for one, and
writes an access log with the host of the call. Other private addresses are
reached unless the installation blocks them, or the call sets
`shouldRefusePrivateNetworks` (for a URL someone without an account entered; the
proxy then also presents no client certificate). A call to the server of a
customer service names its slug in `customerService`: the proxy then also
trusts the certificate authority of that service's registration in the
caller's tenant, and refuses a URL outside the registered origin.

```ts
const send = createWayOutFetch({
  wayOutUrl: "https://proxy:3001",
  token: async () => jwtFor(tenantId), // client_credentials with audience=proxy; cache it
  fetch: internalFetch.fetch, // createMtlsFetch, when the installation uses mutual TLS
});
const answer = await send("https://mcp.customer.example/mcp", {
  method: "POST",
  headers: { authorization: `Bearer ${targetToken}` },
  body: stream,
  signal,
});
```

| Export              | Purpose                                                                                                                                                                                   |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `createWayOutFetch` | `IWayOutFetch`: `(url, { method, headers, body, signal, redirect, shouldRefusePrivateNetworks, customerService })` to the target's `Response`, or why there is none (`IError`)            |
| `WAY_OUT_AUDIENCE`  | `proxy`, the `aud` of the JWT with which a service calls the way out                                                                                                                      |
| `WAY_OUT_HEADERS`   | `x-fundus-url` (the URL to call), `x-fundus-private-networks` (`refuse`), `x-fundus-customer-service` (a slug) and `x-fundus-way-out-error` (marks a refusal of the proxy), for the proxy |

Headers, credentials included, reach the target unchanged, and request and
answer are streamed. No redirect is followed: it is returned as the answer
(`redirect: "manual"`, the default) or fails with
`upstream_redirect_refused` (`redirect: "error"`); a service that follows one
makes a new call, which is checked like the first. A refusal of the proxy
is an error with its code (`outbound_address_forbidden`,
`outbound_address_blocked` for an address a service of the installation blocked, `unauthenticated`,
`bad_gateway`, `gateway_timeout`), so an error answer of the target stays a
`Response`.

### Certificate authorities of addresses

`addressAuthorityKeysOf({ tenantId })` gives the Valkey keys that `service-proxy` and `service-platform` share for the
certificate authorities services register for addresses (`IAddressAuthorityKeys`): `cacheOf(origin)` holds the
platform's answer for `ADDRESS_AUTHORITY_CACHE_MS` from when it was asked for, and `changed` is set for
`ADDRESS_AUTHORITY_CHANGE_MS` before a change is committed. While it is set, nothing cached for the tenant is used.

### Idempotency stores

| Export                         | Purpose                                                                                                                                                                                                         |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `createValkeyIdempotencyStore` | `IIdempotencyStore` in Valkey for several replicas: `SET … NX` claims a key, records expire at `expiresAt`; `invalid_config` for a `service` that is no slug; a stored value that is no record is `unavailable` |
| `createMemoryIdempotencyStore` | `IIdempotencyStore` in the memory of one process                                                                                                                                                                |

`createValkeyIdempotencyStore({ valkey, service })` takes any client with
the `IIdempotencyValkey` commands (`set`, `get`, `del`), such as an
`iovalkey` or `ioredis` client, so this package does not depend on a
driver. Keys are `fundus:idempotency:<service>:<key>`: `service` (e.g. the
product slug) keeps the records of services that share one Valkey apart.

### Product authentication with the platform JWT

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
  audience: "proxy",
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

### Tests

MSW plays the OTLP collector; the
agent of the address guard is tested against a local server, because the guard sits in its connection.

## `/config`

Loads the section of `fundus.config.yaml` that a deployable owns and validates it with the deployable's own zod schema. Secrets are never
in the file, only referenced.

| Export                  | Purpose                                                                                                                                                            |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `loadFundusConfig`      | `loadFundusConfig({ schema, section, formerSection?, path?, environment? })`; an `IResult` with an `invalid_config` error; `formerSection` names a renamed section |
| `durationSchema`        | zod schema for durations such as `500ms`, `30s`, `10m`, `8h`, `30d`, `1h30m`; parses to milliseconds                                                               |
| `parseDuration`         | The same conversion as a function; `undefined` for anything that is not a duration                                                                                 |
| `ILoadFundusConfigArgs` | The arguments of `loadFundusConfig`                                                                                                                                |

The file is `FUNDUS_CONFIG`, or `fundus.config.yaml` in the working
directory. A string that is exactly `${env:NAME}` or `${file:/path}` is
replaced by the environment variable or the file's content.

```yaml
platform:
  mail:
    password: "${env:SMTP_PASSWORD}"
  durations:
    signInCode: 10m
```

The schema of each section belongs to its deployable for now; the shared
schema of the whole file follows with the configuration contract.

## `/events`

Event delivery for Fundus services: the transactional outbox
a state change writes its `IEventEnvelope` and its SpiceDB relationship changes
into, the dispatcher that delivers them (to the platform and to the
authorisation API), and background polling loops. Webhooks are in [`/webhooks`](#webhooks). The service owns its outbox table and its data access;
this package owns the statements, the order of the steps and the protocol.

| Export                       | Purpose                                                                                                                                                                                                                         |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `defineOutbox`               | The product's outbox (an `IResult`, `invalid_config` for a bad table or targets): `emitEvent`, `enqueueEvent`, `enqueueRelationshipWrite`, `enqueueRelationshipDelete`, `lockQueuedRelationships`, `reserveQueuedRelationships` |
| `createOutboxDispatcher`     | An `IResult` (`invalid_config` without a target of the outbox): `dispatchBatch`, `applyQueuedRelationships`, `purgeProcessed`, `start` (the replica's loop)                                                                     |
| `outboxTableSql`             | The table and indexes the product copies into its migrations, as an `IResult`                                                                                                                                                   |
| `platformEventTarget`        | Event target: `POST /events` with the product credential of the event's tenant, keyed by message                                                                                                                                |
| `platformRelationshipTarget` | Relationship target: `POST /authz/relationship-updates`, `DELETE /authz/relationships`; the ZedToken goes to `onZedToken`                                                                                                       |
| `dispatchOutboxMessage`      | Works off one claimed message with the service's `process` (an `IResult`), `markProcessed`, `markFailed`; never throws                                                                                                          |
| `startPollingWorker`         | A replica's background loop: rounds until idle, then `whenIdle` and a wait; a failed round is logged under `name`                                                                                                               |
| `exponentialBackoff`         | `baseMs` doubled with every further attempt                                                                                                                                                                                     |
| Types                        | `IOutbox`, `IOutboxDispatcher`, `IOutboxMessage`, `IClaimedMessage`, `IEventTarget`, `IRelationshipTarget`, `IPollingWorker`, payloads, inputs and results                                                                      |

Event and relationship targets return a `Promise` of an `IResult`: a failed result, or a rejection of the service's own
code, makes the dispatcher retry the message with backoff. `enqueueEvent` fails with `invalid_request` for an event of
another tenant than the transaction.

### The outbox table

Each product owns its data access, so the table is
**SQL the product copies into its own migrations**, not a shared Drizzle
definition: `outboxTableSql({ table: "gateway.outbox_message" })`
prints it. A product on Drizzle declares the same columns in its schema so
Drizzle Kit keeps them. The product adds what only it knows: row-level
security (`FORCE`, `tenant_isolation` with
`tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid`, and a policy that
lets the dispatcher's transactions see every tenant's messages), grants and
the schema.

```sql
create table gateway.outbox_message (
  tenant_id uuid not null,
  id uuid not null,
  payload jsonb not null,
  status text not null default 'pending' check (status in ('pending', 'processed', 'dead')),
  attempts integer not null default 0,
  available_at timestamptz not null default now(),
  locked_until timestamptz,
  last_error text,
  created_at timestamptz not null default now(),
  processed_at timestamptz,
  position bigint generated always as identity,
  primary key (tenant_id, id)
);
create index outbox_message_pending on gateway.outbox_message (available_at) where status = 'pending';
create index outbox_message_pending_position on gateway.outbox_message (tenant_id, position) where status = 'pending';
create index outbox_message_processed on gateway.outbox_message (processed_at) where status = 'processed';
```

The package never connects to the database itself: it hands statements
(`{ text, values }` with `$1` placeholders) to an `execute` function of the
product, which runs them with its own driver (`pg`, `postgres` `unsafe`,
Drizzle `sql`).

### Writing: inside the state change's transaction

```ts
import { defineOutbox } from "@fundusstack/server-sdk/events";

export const outbox = defineOutbox({
  table: "gateway.outbox_message",
  eventTargets: ["platform"], // one message per target, retried on its own
});

// In the product's tenant transaction (`SET LOCAL app.tenant_id`):
const transaction = { tenantId, execute: (statement) => tx.unsafe(statement.text, [...statement.values]) };
await outbox.emitEvent(transaction, { type: "gateway.server.created", actor, data: { serverId } });
const server = `gateway/server:${serverId}`;
await outbox.enqueueRelationshipWrite(transaction, {
  updates: [
    // A new resource joins the tenant in the same batch (G-0011 §7.4.6).
    {
      operation: "touch",
      relationship: { resource: server, relation: "tenant", subject: `tenant:${tenantId}` },
    },
    {
      operation: "touch",
      relationship: {
        resource: server,
        relation: "owner",
        subject: `user:${actor.id}`,
      },
    },
  ],
  resource: serverId, // handed back with the ZedToken
});
```

`enqueueRelationshipWrite` and `enqueueRelationshipDelete` return the
message id; pass the ids to `applyQueuedRelationships` to learn whether
exactly those changes were applied.

Give the transaction the `traceparent` of the request span
(`traceparent: formatTraceparent(fields.trace)` of `@fundusstack/server-sdk/http`):
every event `emitEvent` creates then carries it, so whoever handles the
event continues the trace (policy § 10.7 (3)). The platform removes it
before an event leaves the installation.

Every message carries the transaction's `tenantId`; `enqueueEvent` refuses
an event of another tenant. Queue relationship updates as `touch` where you
can: delivery is at least once, and a repeated `create` fails.

### Delivering: the dispatcher

```ts
import {
  createOutboxDispatcher,
  platformEventTarget,
  platformRelationshipTarget,
} from "@fundusstack/server-sdk/events";
import { createServiceCredentials } from "@fundusstack/platform-sdk";

const credentials = createServiceCredentials({
  platformUrl,
  serviceSlug: "gateway",
  authentication: { clientSecret },
});
const dispatcher = createOutboxDispatcher({
  outbox,
  // Each statement in a transaction of its own that sees every tenant's messages.
  execute: (statement) => asOutboxDispatcher((tx) => tx.unsafe(statement.text, [...statement.values])),
  targets: {
    events: {
      platform: platformEventTarget({ platformUrl, credentials }),
    },
    relationships: platformRelationshipTarget({
      platformUrl,
      credentials,
      onZedToken: ({ tenantId, resource, zedToken }) => storeZedToken(tenantId, resource, zedToken),
    }),
  },
  logger,
  telemetry, // `createTelemetry` of `@fundusstack/server-sdk/http`: a span per round and per message
});
const worker = dispatcher.start(); // every replica runs one; worker.stop() at shutdown

// After the commit of a state change that queued relationships, so the
// caller's next request is authorised with them:
const { applied } = await dispatcher.applyQueuedRelationships({ tenantId, messageIds: [grantId, revokeId] });
// `applied: false`: a change failed or another replica is still at it; it
// stays in the outbox. Treat it as an error where a revoke must hold at once.
```

- **Demos:** where the demos of the installation have a domain of their own, both platform targets need
  `demoPlatformUrl` next to `platformUrl`, or the messages of a demo fail
  ([platform-sdk](../platform-sdk/README.md#an-installation-with-a-domain-for-demos)).
- **Claiming:** due messages that no replica holds, `FOR UPDATE SKIP LOCKED`,
  then a lease (`leaseMs`, default one minute); several replicas never work
  on one message at once, and a dead replica's messages return when its
  lease ends. A batch (`batchSize`, default 20) is delivered in queue order
  (`position`). Right before each delivery the replica confirms that its
  claim is still the latest and extends the lease; if the lease ran out, it
  leaves the message to the replica that claimed it again. Outcomes are
  recorded only for the latest claim. Keep `leaseMs` above the longest
  single delivery.
- **Reserving:** a batch can claim relationship changes the moment they are
  committed and then work on older messages first, longer than
  `applyQueuedRelationships` waits. A transaction whose caller applies its
  changes right after the commit calls `reserveQueuedRelationships` last:
  the tenant's changes that no replica holds are then left out of every
  batch for `reservationMs` (an input of `defineOutbox`, default one
  minute), while `applyQueuedRelationships` still claims them. A reserved
  message keeps `attempts` at 0. The reservation is a lease, so it never
  strands a change: what the caller does not apply, because it crashed or
  timed out, goes to the dispatcher once the lease ends.
- **Relationship order:** the relationship changes of a tenant are applied
  strictly one after the other, in queue order. A younger one waits while
  an older one is pending, even in backoff, so a retried grant never
  overtakes a later revoke. A change that keeps failing holds back the
  tenant's later changes until it is `dead`. Queuing a relationship change
  takes a transaction lock per tenant, so transactions that queue
  relationship changes of one tenant commit one after the other and the
  queue order is their commit order. A transaction that derives changes from
  rows calls `lockQueuedRelationships` before it reads them, so a change
  committed or queued meanwhile is never undone by an older row.
- **Target not ready:** while `isRelationshipTargetReady` returns `false`
  (the service has not written its SpiceDB schema yet), relationship changes
  stay queued without using up an attempt and `applyQueuedRelationships`
  answers `isApplied: false`; events are delivered.
- **Retries:** a failed delivery is due again after `retryMs` (default five
  seconds), doubled with every attempt; after `maxAttempts` (default 10) it
  is `dead` and stays for inspection with its `last_error`.
- **Spans:** with `telemetry`, every round and every message runs in a
  span of its own (policy § 10.7 (4)). An event's span (`outbox.event`)
  continues the event's `traceparent` and links to it; a relationship
  message's continues the round. A target gets the span as
  `delivery.trace`; `platformEventTarget` sends it as `traceparent` with
  the event's own in the body. `startPollingWorker` takes `telemetry` as
  well and gives `runRound` and `whenIdle` the trace context of their span.
- **Retention:** `processed` messages are deleted after `retentionMs`
  (default seven days), at most once a minute, busy or idle.
- **Targets:** every event is queued once per name in `eventTargets`. An
  event message without a target (written by an outbox with a single target
  before targets existed) goes to the only target; before adding a second
  target, let such messages drain.
- **Platform events**: `POST /events` with the product
  credential of the event's tenant; the outbox message id is the
  `Idempotency-Key`, so a retry is idempotent (`200`), and a `409` (same key,
  other content) fails until the message is dead. The platform assigns the id
  of the event it forwards.
- **Relationships**: updates go to `POST
  /authz/relationship-updates` with the message id as `Idempotency-Key`, deletes to
  `DELETE /authz/relationships`; `onZedToken` gets the ZedToken to store
  with the resource. When `onZedToken` throws, the message is retried.

Only the platform delivers webhooks (Webhooks and realtime, Delivery (2)): a
service has no event target of its own for webhooks. A service that reacts to
events of others is an internal subscriber in the configuration of the
installation (`platform.internalSubscribers`).

`postWebhook` posts only to a subscriber the operator lists in
`fundus.config.yaml` (the platform's deliveries to an internal subscriber)
and checks no address. An endpoint a tenant entered leaves through the way
out of `service-proxy` instead (policy § 9.5 (6), `createWayOutFetch` of
`@fundusstack/server-sdk/http`), which refuses the networks of the installation on
the address it connects to.

### Tests

`pnpm test` runs the unit tests, with MSW for the webhook endpoints and the platform; `pnpm test:features` runs the outbox
against PostgreSQL in a container (Docker), as CI does.

## `/webhooks`

Standard Webhooks: secrets, signing, posting with protection against server-side request forgery, and verifying on the
receiving side. The outbox that queues deliveries is in [`/events`](#events).

| Export                   | Purpose                                                                                                                                                                                     |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `createWebhookSecret`    | `whsec_<base64>` signing secret                                                                                                                                                             |
| `signWebhook`            | `webhook-signature` `v1,<base64 HMAC-SHA256>` of `<id>.<timestamp>.<body>`                                                                                                                  |
| `verifyWebhookSignature` | The receiving side: id, timestamp within the tolerance and one matching `v1` signature                                                                                                      |
| `postWebhook`            | Posts a delivery to a subscriber the operator configured, without following redirects, with a timeout; the status, or the error, as an `IResult`. Tenants' endpoints go through the way out |
| `isForbiddenAddress`     | Private, loopback, link-local and reserved addresses (server-side request forgery), unless allowed                                                                                          |
| Types                    | `IWebhookRequest`, `ISignWebhookArgs`, `IVerifyWebhookSignatureArgs`, `IIsForbiddenAddressArgs`                                                                                             |

### Receiving webhooks in a product

The platform delivers its events (`platform.user.deleted`, `platform.product.enabled`, …) to the internal subscribers listed in
`platform.internalSubscribers` of `fundus.config.yaml` (see the service-platform README). A receiver
is a plain route on its own origin, reached by the platform directly, not
through the proxy, so it carries no platform JWT: the signature is its only
authentication. A request that reaches the route through the proxy (with a
platform JWT) is not a delivery and fails the signature check like any
other.

```ts
import { verifyWebhookSignature } from "@fundusstack/server-sdk/webhooks";
import type { IEventEnvelope } from "@fundusstack/platform-sdk/core";

// `body` is the raw request body, exactly as received: verify before parsing.
if (!verifyWebhookSignature({ secret: config.platformWebhookSecret, headers, body })) {
  return new Response(null, { status: 401 });
}
const event = JSON.parse(body) as IEventEnvelope;
const webhookId = headers["webhook-id"]; // the event id, the same on every retry
if (await alreadyHandled(webhookId)) return new Response(null, { status: 204 });
await handle(event); // in one transaction with recording webhookId as handled, a unique key
return new Response(null, { status: 204 });
```

- **Verify first.** Read the raw body, check the signature, then parse.
  Answer `401` when it does not verify; the platform retries and finally
  sets the delivery aside as `dead`.
- **Idempotent by `webhook-id`.** Delivery is at least once: a failed or
  timed-out attempt is retried with the same `webhook-id`. Record the ids
  you handled (for example a table with a unique
  `webhook_id`, kept longer than the platform's retries) and
  answer `2xx` to a repeat without handling it again.
- **Answer quickly** with `2xx`; anything else, a timeout or a redirect
  counts as a failure and is retried with exponential backoff.
- **Continue the trace.** The delivery's `traceparent` header is the
  span of the platform's attempt, so the request span of the route is
  already in the event's trace; the body's `traceparent` names the span
  that published the event. Handle it later with `runInSpan` of
  `@fundusstack/server-sdk/http` and `traceparent: event.traceparent`.
- **Scope by `tenantId`.** Every event carries the tenant it belongs to;
  apply it only to that tenant's data.
- **Expect any order.** Deliveries are retried independently, so an older
  event can arrive after a newer one. Before acting on an event that
  changes what a tenant may do, read the current state from the platform and
  act only if it still applies.

## `/spicedb`

Authorisation for Fundus services: a `fetch` client for SpiceDB's HTTP API. No gRPC.
Every function takes a context with `spiceDb: { url, presharedKey }`. Every function that calls SpiceDB returns
an `IResult` whose error is a `ISpiceDbError` value (`spiceDbStatus`, `code`, `detail`, `cause`): `spiceDbStatus` is SpiceDB's
HTTP status, or `undefined` when SpiceDB could not be reached or its answer could not be read. `code` says what SpiceDB
refused without the ids `detail` may hold, so it may be logged, e.g. `ERROR_REASON_SCHEMA_TYPE_ERROR delete_relation role#notes_use`.

Every call has a time limit: SpiceDB has 5 seconds to answer, and 30 for `writeSchema` and `deleteRelationships`, whose work
grows with what it stores. After that the call fails like one that could not reach SpiceDB.

| Export                              | Purpose                                                                                                                                                 |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `checkPermission`                   | One check; `{ allowed, checkedAt }` with the ZedToken                                                                                                   |
| `checkBulkPermissions`              | Several checks in one call                                                                                                                              |
| `lookupResources`, `lookupSubjects` | Ids a subject may reach (at most `limit` of them), subjects that hold a permission                                                                      |
| `readRelationships`                 | Stored relationships matching a filter, also by an id prefix (`resourceIdPrefix`)                                                                       |
| `writeRelationships`                | Touch, create or delete relationships; returns the ZedToken                                                                                             |
| `deleteRelationships`               | Delete by filter, also by an id prefix                                                                                                                  |
| `readSchema`, `writeSchema`         | The schema                                                                                                                                              |
| `isSpiceDbInvalidArgument`          | Whether a `ISpiceDbError` is SpiceDB refusing the request (`400`) rather than being down                                                                |
| `composeSchema`                     | The platform's base schema with the catalogue's permissions and product fragments                                                                       |
| `schemaFragmentProblemOf`           | Why a product's schema fragment breaks the fragment rules, or `undefined`                                                                               |
| Types                               | `ISpiceDbContext`, `IConsistency`, `IRelationship`, `IRelationshipUpdate`, `IObjectReference`, `ISubjectReference`, `ISpiceDbError`, inputs and results |

`IConsistency` is `minimizeLatency` (default), `full` or `atLeastAsFresh`
with a ZedToken. A service's relationship writes of a state change go
through its outbox, not straight through this client. Products do not use
this package: they reach SpiceDB only through the platform's authorisation
API (`/authz/*`), with `platform.authz` of `@fundusstack/platform-sdk`.

### Schema composition

The platform owns the base schema (`tenant`, `role`, `user`,
`service_account`, `team`, `product`, `product_namespace`, `operator`,
`installation`, `delegation`, `customer_permission`, `customer_resource`,
`secrets/folder`, `secrets/secret`, `secrets/binding`). It starts with `use expiration`, so a
relationship may carry `expiresAt`, which `writeRelationships` sends and
`readRelationships` returns. The
operators of an installation are `operator` objects that are a `member` of
the one `installation`, which gives them its permission `operator`; the service
account that is its `demo_manager` holds `manage_demos`. The `filler` of a
`tenant` is that service account while it fills a demo with example data (`fill`).
`composeSchema({ permissions, products })` writes one `tenant` permission
per catalogue permission (`platform.manage_users` becomes
`platform_manage_users`), held by owners, direct assignees and the
assignees of roles that contain it; a product's permissions also need the
product being enabled for the tenant (`enabled_<namespace>->principal`). A
product's permission with `isPeopleOnly` accepts only users:
`assigned_<permission>` takes `user`, a role grants it only through
`user:*`, and it needs `enabled_<namespace>->person` (`product#person` is
`user:*`), so no service account holds it, not even as owner or team member.
Write `product:<slug>#person@user:*` with `principal`. The products'
fragments follow the base schema unchanged. The catalogue must contain
`platform.view_access` and `platform.manage_secrets`, to which the base schema
refers.

A permission that a customer service of one tenant declares
(`x-invoices.approve`) is no permission of `tenant`, since the schema is the
same for every tenant: it is the object
`customer_permission:<tenant>/<slug>/<name>`, whose permission `held` the
tenant's owners hold, as do its `assignee`s and the assignees of the `role`s
that contain it, while they are members of the tenant. Its relationships are
data the platform writes, so registering a customer service never changes
the schema. Its resources are objects of `customer_resource`,
`<tenant>/<slug>/<kind>/<id>`, with `owner`, `editor`, `viewer` and a
`parent`: `manage`, `edit` and `view` follow the parent.

The secret store of the platform has three definitions; `secrets` is therefore no
namespace of a product. Rights are given on a `secrets/folder` (`lister`,
`revealer`, `writer`, `manager`, `consumer`) and reach every folder below it
through `parent`: `view`, `reveal`, `write`, `manage` and `use`. A
`secrets/secret` has the permissions of its `folder`. `tenant#platform_manage_secrets`
holds all of them except `reveal`, which has to be given and which, through
`person` (`user:*`), no service account ever holds. A `secrets/binding` lets its
`consumer`, the service account of a service of the tenant, `resolve` a secret.

The base schema also holds the permissions of services, which are no
permissions of the catalogue, so no tenant can give them to anyone. The
platform writes `tenant#service@service_account:<slug>` for the service
account of each service, and `product_namespace:<namespace>#writer` for the
service that writes a namespace:

| Permission                            | Held by                                                                                      |
| ------------------------------------- | -------------------------------------------------------------------------------------------- |
| `tenant#platform_check_access`        | `platform_view_access`, a `service` that is a `member`, and an `event_publisher` that is one |
| `tenant#platform_read_relationships`  | `platform_view_access`, every `service` and `event_publisher`                                |
| `tenant#platform_write_relationships` | every `service` and `event_publisher`                                                        |
| `tenant#platform_publish_events`      | every `service` and `event_publisher`                                                        |
| `product_namespace#write`             | the `writer` of the namespace                                                                |

A `delegation` (policy § 9.7 (2)) is written by the platform alone, since
it is no definition of a product's namespace: `tenant`, the user as
`delegator`, the service account of a service as `delegate` with the
delegation's expiry, and the service account of every receiver it may call
for the user as `receiver` (`platform` for the platform). The platform
issues a JWT for the user to the service only when `act` (the service),
`delegator_active` (the user) and `reach` (the receiver) all hold.

`schemaFragmentProblemOf({ namespace, fragment })` checks a product's
fragment before it is composed. It returns why the fragment is refused:

- something other than `definition` and `caveat` blocks, a block that
  does not close, nested braces, string literals or a statement other than
  `relation` and `permission`: `its SpiceDB schema cannot be read`;
- a definition or caveat not named `<namespace>/<name>`;
- a definition without exactly `relation tenant: tenant`;
- a permission that does not end with `& tenant->member`, or has a `+` or
  `-` outside parentheses before it. Write unions and exclusions in
  parentheses, `(owner + reader) & tenant->member`, so the gate covers the
  whole expression whatever SpiceDB's operator precedence.

Statements split the way SpiceDB splits them: at `;` and at a line that
ends in a name, `)` or `*`. The check refuses what it cannot read rather
than guessing, so a fragment it accepts is one whose permissions all carry
the gate.

```text
definition notes/notebook {
  relation tenant: tenant
  relation owner: user | service_account
  permission edit = owner & tenant->notes_edit & tenant->member
}
```

### Tests

MSW plays SpiceDB.

## `/secrets`

Secrets and credentials of every Fundus deployable: stored
secrets are envelope encrypted with a data key per tenant, products keep only `secret://` references, the platform
reads secrets of a customer's system through the contract of secret sources, logs never show a secret, and people
connect to target systems with OAuth.

Every function and every method of a returned object that can fail returns an `IResult` of `@fundusstack/platform-sdk/core`
(a `Promise` of one when it is asynchronous) and never throws: check `isOk` before using the value. The `cause`
of an error holds what used to be its `details`, e.g. the OAuth error code; it is logged, never sent to a client.

The helpers for the text of a `secret://` reference (`parseSecretUri`, `formatSecretUri`, `isSecretName`, `isSecretPath`,
`ISecretUri`) are not here but in `@fundusstack/platform-sdk/secrets`, because forms in a browser need them too. This path
is for the values: encryption, key management, secret sources, redaction and OAuth connections, all in Node.js.

| Export                                                           | Purpose                                                                                                                                                                                                                                                          |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `keyRingSchema`                                                  | zod schema of a key ring in `fundus.config.yaml` (`active`, `keys`); parses to a `IKeyRing`                                                                                                                                                                      |
| `createKeyRing`                                                  | The same from code; `invalid_config` for a bad key id, key or active key                                                                                                                                                                                         |
| `createDataKeys`                                                 | One data key per owner, wrapped by key management: `keyRingOf`, `rotate`, `rewrap`, `remove`                                                                                                                                                                     |
| `keyManagementSchema`                                            | zod schema of a key management section (`type: file` or `transit`); `createKeyManagement` makes it                                                                                                                                                               |
| `generateDataKey`                                                | A new key: base64 of 32 random bytes (like `openssl rand -base64 32`)                                                                                                                                                                                            |
| `encryptSecret`                                                  | `encryptSecret({ keyRing, plaintext, associatedData })` → `v1.<keyId>.<iv>.<tag>.<ciphertext>`                                                                                                                                                                   |
| `decryptSecret`                                                  | `decryptSecret({ keyRing, ciphertext, associatedData })`; `encryption_key_unknown`, `secret_decryption_failed`                                                                                                                                                   |
| `needsReEncryption`                                              | Whether a ciphertext uses a key other than the active one                                                                                                                                                                                                        |
| `reEncryptSecret`                                                | Rotation step: re-encrypts with the active key, returns an up-to-date ciphertext unchanged                                                                                                                                                                       |
| `secretUriSchema`                                                | zod schema for a reference in configuration or API input                                                                                                                                                                                                         |
| `createSecretSourceClient`                                       | The client of one secret source for `service-platform`: `status`, `listSecretEntries`, `resolve`; see below                                                                                                                                                      |
| `secretSourceUrlSchema`                                          | zod schema of the URL a source is registered with: HTTPS, or HTTP inside the cluster (`isInternalAddress`)                                                                                                                                                       |
| `SECRET_SOURCE_CONTRACT_VERSION`, `SECRET_RESOLUTION_BATCH_SIZE` | `1.0.0`, the version of the contract; `100`, the most entries of one `POST /secret-resolutions`                                                                                                                                                                  |
| `redactSecrets`                                                  | Copy of a log value without secrets: fields with secret names and known secret values become `[REDACTED]`                                                                                                                                                        |
| `createOAuthConnectionClient`                                    | OAuth per person to a target system: discovery, client registration, PKCE, refresh with rotation, revocation; tokens encrypted, per tenant with its data key; moves ciphertexts from previous key rings                                                          |
| Types                                                            | `IKeyRing`, `IKeyRingConfig`, `IKeyManagement` (and its configs), `IDataKeys`, `IDataKeyStore`, `IStoredDataKey`, `IAssociatedData`, `IResolvedSecret`, `ISecretResolver`, `ISecretResolveContext`, inputs                                                       |
| Source types                                                     | `ISecretSourceClient`, `ISecretSourceClientConfig`, `ISecretSourceTokenRequest`, `ISecretSourceFetch`, `ISecretSourceFetchInit`, `ISecretSourceStatus`, `ISecretEntry`, `ISecretEntryPage`, `IListSecretEntriesArgs`, `ISecretLocation`, `ISecretSourceResult`   |
| OAuth types                                                      | `IOAuthConnectionClient`, `IOAuthConnectionClientConfig`, `IOAuthTarget`, `IOAuthClientCredentials`, `IOAuthClientAuthMethod`, `IOAuthGrant`, `IOAuthGrantOwner`, `IConnectionRow`, `IAuthorizationRequest`, `IAuthorizationState`, `IRevokeGrantResult`, inputs |

### Envelope encryption

Every service that stores a secret of a tenant encrypts it with the data key
of that tenant; the master key, which only the key management knows, encrypts
the data keys. Secrets of no tenant use the data key of the installation
(`installationKeyOwner`).

```yaml
platform:
  keyManagement: # keyManagementSchema
    type: file # a file, also a mounted Kubernetes secret
    active: k1
    keys:
      k1: /run/secrets/master-key # base64 of 32 bytes
    # or:
    # type: transit # OpenBao or HashiCorp Vault
    # address: https://openbao:8200
    # key: fundus # aes256-gcm96
    # tokenFile: /var/run/openbao/token # or token: ${env:OPENBAO_TOKEN}
```

```ts
const keyManagement = createKeyManagement(config.keyManagement);
if (!keyManagement.isOk) return keyManagement;
const dataKeys = createDataKeys({
  keyManagement: keyManagement.value,
  store, // a DataKeyStore over a table of the service's own schema
  cacheTtlMs: 60_000,
});

const keyRing = await dataKeys.keyRingOf(tenantId); // before the database transaction
if (!keyRing.isOk) return keyRing;
const associatedData = { tenantId, record: "identity_mfa_factor", id: factorId };
const stored = encryptSecret({ keyRing: keyRing.value, plaintext: secret, associatedData });
if (!stored.isOk) return stored;
const plain = decryptSecret({ keyRing: keyRing.value, ciphertext: stored.value, associatedData });
```

- **Store.** A table with the primary key (owner, version) that holds the
  wrapped key and when it was created. `insert` ignores an existing version,
  so replicas that start together agree on one key.
- **Master key rotation.** File: add the new key to `keys` on every replica,
  then make it `active`. Transit: rotate the key in the server. Then
  `dataKeys.rewrap(owners)` wraps the data keys again; no secret is encrypted
  again.
- **Data key rotation.** `dataKeys.rotate(owner)`, then `reEncryptSecret` for
  the stored secrets of that owner once the new key is active (twice
  `cacheTtlMs`).
- **Final deletion of a platform.tenant.** `dataKeys.remove(tenantId)` makes every
  secret of the tenant unreadable.
- **Transit policy.** `update` on `<mount>/encrypt/<key>` and
  `<mount>/decrypt/<key>`, `read` on `<mount>/keys/<key>`. Renewing the token
  is the job of an agent that writes `tokenFile`.

### Key rings

For keys that are not per tenant, such as the key of
`createOAuthConnectionClient`, a key ring holds them in the configuration.

```yaml
platform:
  connections:
    encryptionKeys:
      active: k2
      keys:
        k2: ${env:CONNECTION_KEY_K2}
        k1: ${file:/run/secrets/connection-key-k1}
```

```ts
const schema = z.object({ connections: z.object({ encryptionKeys: keyRingSchema }) });
const config = loadFundusConfig({ schema, section: "platform" });

const associatedData = { tenantId, record: "connection", id: connectionId };
const stored = encryptSecret({
  keyRing: config.connections.encryptionKeys,
  plaintext: secret,
  associatedData,
});
const secret = decryptSecret({
  keyRing: config.connections.encryptionKeys,
  ciphertext: stored,
  associatedData,
});
```

- **AES-256-GCM** with a random 96-bit IV per encryption. The version and
  the key id are authenticated too.
- **Associated data is required.** Bind every ciphertext at least to its
  tenant and row (`tenantId`, table, id). It is not stored; decryption with
  other values fails, so a ciphertext copied to another tenant or row is
  useless.
- **Key material is not reachable** from a `IKeyRing`: logging or serialising
  it shows only the key ids.

#### Rotating a key without downtime

1. Generate a new key (`generateDataKey`) and add it to `keys` on every
   replica, keeping `active` as it is. Never reuse key bytes under a new id.
2. Once every replica has it, set `active` to the new key. New secrets use
   it; old ones still decrypt.
3. Once every replica runs with the new `active` key, re-encrypt stored
   secrets: for each row `needsReEncryption` finds, call `reEncryptSecret`
   and write the result only if the row still holds the ciphertext you read
   (row lock or `WHERE secret = <old>`), so a concurrent change wins.
4. Remove the old key once no ciphertext names it.

Rotate a key long before it has encrypted 2³² values (random IVs).

### Secret references

Products and their records hold references, never values: `secret://<folder>/<NAME>`, such as
`secret://payments/db/DB_PASSWORD`, or `secret://DB_PASSWORD` at the top level. The secrets feature of
`service-platform` stores the secret and resolves it for the services it is bound to. `ISecretResolver` is what
resolves a reference for a service, such as the client of the platform's SDK, and `createOAuthConnectionClient` takes
one for the `clientSecret.reference` of a pre-registered client.

### Secret sources

A secret source is a system of a customer, or a ready-made integration, that holds secrets the platform reads on
demand. It implements one small open HTTP contract
([`openapi/secretSource.v1.json`](./openapi/secretSource.v1.json), also exported as
`@fundusstack/server-sdk/secrets/secretSource.v1.json`), relative to the URL it is registered with:

| Operation                               | Answer                                                                                                                  |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `GET /status`                           | `200` with `meta.status` `ok` and `meta.contractVersion`, or `503 secret_source_unavailable`                            |
| `GET /secret-entries?filter[path]=/a/b` | The secrets and folders one level below the path (`kind`, `name`, `version`, `updatedAt`), cursor pagination, no values |
| `POST /secret-resolutions`              | For up to 100 `{ path, name }`, a result per entry in `meta.secret`: the value or an error; `Cache-Control: no-store`   |

Only `service-platform` calls a source. Every call carries a JWT of the platform: `iss` the issuer of the tenant,
`aud` the URL of the source, the claim `tenantId`, and an `exp` of at most 60 seconds. HTTPS is required, except
for an address inside the cluster; mutual TLS is optional, with a client certificate of the tenant CA. Names must be
valid names of environment variables; mapping the names of the system behind the source is the job of the source.

```ts
const source = createSecretSourceClient({
  url: registered.url, // secretSourceUrlSchema checked it on registration
  token: ({ tenantId, audience }) => signSourceJwt({ tenantId, audience }), // exp at most 60 s
  fetch: mtls ? createMtlsFetch(tenantIdentity)?.fetch : wayOutFetch, // optional
});
if (!source.isOk) return source; // invalid_config: an unusable URL
const status = await source.value.status({ tenantId }); // "Test Connection"
const page = await source.value.listSecretEntries({ path: "/payments", size: 50 }, { tenantId });
const results = await source.value.resolve([{ path: "/payments/db", name: "DB_PASSWORD" }], { tenantId });
// results.value: [{ path, name, value }] or [{ path, name, error }], in the order asked
```

The client asks on every call and never caches, logs or stores a value; caching is the job of its caller. A redirect
is never followed. `resolve` sends batches of 100 and answers a malformed location with `invalid_secret_path`
without sending it; an answer that does not hold one result per entry, in order, is `secret_source_rejected` as a
whole. For tests, and as a reference for people who build a source, `startFakeSecretSource` of
`@fundusstack/testing-sdk/fakes` is a source with fixed secrets in memory.

| Error code                  | Meaning                                                                                 |
| --------------------------- | --------------------------------------------------------------------------------------- |
| `invalid_secret_path`       | A malformed path or name, nothing was sent; or the source cannot address the path (400) |
| `invalid_params`            | A page size outside 1 to 200 or an empty cursor, nothing was sent (400)                 |
| `secret_not_found`          | No folder at the listed path, or no secret for one result (404)                         |
| `secret_forbidden`          | For one result: the source refused the tenant this secret (403)                         |
| `secret_source_auth_failed` | The source refused the token or the client certificate (502)                            |
| `secret_source_rejected`    | Another refusal, an answer outside the contract, or a value larger than 64 KiB (502)    |
| `secret_source_unavailable` | Not reachable, timed out, redirect, `429` (with `cause.retryAfter`) or `5xx` (503)      |

### Redaction

```ts
logger.info("upstream call failed", redactSecrets({ url, headers, error: message }, { secrets: [token] }));
```

Fields whose names end in `password`, `passphrase`, `secret`, `token`,
`apiKey`, `authorization`, `cookie`, `privateKey`, `credential(s)`,
`encryptionKey(s)` or `presharedKey` are hidden, at any depth. Errors and
other objects come back as plain data, binary data as `[REDACTED]`. References
(`secretReference`) stay readable.

### OAuth per person to a target system

`createOAuthConnectionClient` runs the OAuth flow to a target system, such
as a vendor's MCP server, once per person, so nobody keeps a personal
token on their laptop. It is stateless: it returns plain data (the
target, the client, the grant) with every secret encrypted by the key
ring, and the product stores it.

```ts
const created = createOAuthConnectionClient({
  keyRing: config.connections.encryptionKeys,
  secretResolver,
  isAllowedUrl: (url) => allowedTargetHosts.has(url.host), // the product's egress policy
  wayOut: createWayOutFetch({ wayOutUrl, token: () => proxyTokenOf(tenantId) }), // @fundusstack/server-sdk/http
});
if (!created.isOk) return created;
const oauth = created.value;
// Every method below returns an IResult; the checks of `isOk` are left out.

// 1. Discovery (RFC 9728, RFC 8414), e.g. after the target answered 401.
const target = await oauth.discoverOAuthTarget({
  resource: "https://mcp.vendor.example/mcp",
  wwwAuthenticate,
});

// 2. A client: pre-registered (secret by reference) or registered now (RFC 7591).
const client =
  preRegistered ?? (await oauth.registerClient({ target, tenantId, redirectUris, clientName: "Fundus" }));

// 3. Send the person to the target (code flow, PKCE S256, resource indicator).
//    The redirect URI carries the connection id, so it is unique per target.
const owner = { tenantId, principalId };
const sessionBinding = sha256(sessionId); // only this browser session holds it
const redirectUri = `https://proxy.example.com/connections/${connectionId}/callback`;
const { url } = oauth.startAuthorization({ target, client, owner, redirectUri, sessionBinding });

// 4. Callback: exchange the code; the state is used once.
const grant = await oauth.completeAuthorization({
  target,
  client,
  owner,
  sessionBinding,
  redirectUri: callbackUrlWithoutQuery,
  parameters: query,
  associatedData: { record: "connection", id: connectionId },
  consumeState: (id, expiresAt) => usedStates.insertIfAbsent(id, expiresAt),
});

// 5. Use, refresh (store the result: it may hold a rotated refresh token), revoke.
const token = oauth.accessTokenOf({ grant, owner, associatedData });
const renewed = await oauth.refreshGrant({ target, client, grant, owner, associatedData });
await oauth.revokeGrant({ target, client, grant, owner, associatedData });
```

- **Discovery.** Protected Resource Metadata comes from the
  `resource_metadata` of the `401` challenge or the well-known URL (with
  the path and query, then at the root); its `resource` must be exactly
  the requested one. The authorization server's metadata (RFC 8414,
  OpenID Connect Discovery as fallback) must name exactly the issuer it
  was fetched for and offer the code flow with `S256`. A target without
  resource metadata needs a configured `issuer`; no resource indicator
  is sent to it then. The scopes are the challenge's `scope`, else the
  resource metadata's `scopes_supported`; with a configured `issuer`, only
  if that metadata names the issuer in `authorization_servers` (its
  `resource` is not compared), and discovery goes on without scopes when
  the metadata is missing or cannot be read. The authorization server's
  `scopes_supported` is not used: it lists every scope of the server.
- **Requests.** HTTPS only, no redirects, a timeout (`timeout`, default
  10 s), bodies up to 1 MiB. Loopback hosts are refused, but with
  `isLoopbackAllowed` (plain HTTP included), for tests. `isAllowedUrl` is
  required: the product's egress policy, e.g. an allowlist of target hosts.
- **Way out.** `wayOut` is required: every request leaves through
  `service-proxy` (policy § 9.5 (6)) and the service connects to no URL a
  tenant entered. The proxy checks the address it connects to, so private
  addresses are accepted unless it blocks them, and DNS rebinding cannot
  slip through; a refused address is `oauth_url_forbidden`. Make one client
  per tenant with that tenant's JWT:

  ```ts
  createOAuthConnectionClient({
    keyRing,
    isAllowedUrl,
    wayOut: createWayOutFetch({ wayOutUrl, token: () => proxyTokenOf(tenantId) }), // @fundusstack/server-sdk/http
  });
  ```

- **Clients.** A client carries the `issuer` it is registered at and is
  never used with another, so a target whose metadata changes does not
  receive the client secret.
- **`state`.** Holds a random id, the PKCE verifier, issuer, client and
  redirect URI, encrypted and bound to the person's tenant, principal and
  browser session (`sessionBinding`). It completes only in that session,
  for that target and client, within `authorizationTtl` (default 10
  minutes), and only once: `consumeState` must record the id atomically.
- **Mix-up.** The callback must arrive at the redirect URI the
  authorization started with, and `iss` (RFC 9207) must name the issuer;
  it is required when the server announces it. For targets without
  `iss`, use a redirect URI unique to the target (e.g. with the
  connection id), from the product's trusted callback route. Redirect
  URIs carry no query. The state also keeps whether `iss` was required
  and the token endpoint, so a target changed in the meantime does not
  relax the checks. The callback's shape (`state`, exactly one of `code`
  and `error`, each once) is checked before the state is used up.
- **Tokens.** Access and refresh tokens are encrypted and bound to the
  product's row (`associatedData`, a `IConnectionRow` with `record` and
  `id`) plus tenant, principal, issuer, client
  and which token it is. A token copied to another person, row or client
  does not decrypt. A registered client's secret is bound to its tenant,
  issuer and client id. A secret reference is resolved for the tenant.
- **Refresh.** Serialize refreshes per connection (row lock): with
  rotation the old refresh token stops working, so a second concurrent
  refresh fails. Store the returned grant every time.
- **Data keys.** With envelope encryption, give the client the tenant's
  data key (`keyRing: await dataKeys.keyRingOf(tenantId)`) and make one
  client per tenant; making one is cheap. A pre-registered client's
  secret can be stored too: `encryptClientSecret({ tenantId, issuer,
  clientId, clientSecret })` returns the `clientSecret` to store, bound
  like a registered one.
- **Moving keys.** `previousKeyRings` only decrypt, e.g. the key ring of
  the installation that encrypted tokens before data keys. A migration
  runs `reEncryptGrant` and `reEncryptClientSecret` over the stored rows
  and writes back what changed; both return a result with the same object
  when it is already under the active key. Then drop the previous ring.

| Error code                   | Meaning                                                                                                  |
| ---------------------------- | -------------------------------------------------------------------------------------------------------- |
| `oauth_grant_invalid`        | `invalid_grant` or no refresh token: revoked or expired; mark the connection broken (409)                |
| `oauth_client_invalid`       | The target refused the client (`invalid_client`); register again or fix the secret                       |
| `oauth_state_invalid`        | The `state` was changed, expired, or belongs to another person, target or client                         |
| `oauth_callback_invalid`     | No `state` or `code`, or the response names another issuer                                               |
| `oauth_authorization_denied` | The person or the target declined; `cause.error` holds the OAuth error code                              |
| `oauth_discovery_failed`     | No metadata, malformed metadata, or metadata for another resource or issuer                              |
| `oauth_target_unsupported`   | No `S256` PKCE, no code flow, or no registration endpoint for `registerClient`                           |
| `oauth_url_forbidden`        | A URL is not HTTPS, is loopback, holds user info or a fragment, `isAllowedUrl` or the way out refused it |
| `oauth_target_rejected`      | Another OAuth error, or a malformed response                                                             |
| `oauth_target_unavailable`   | Network failure, timeout, redirect or `5xx` (503)                                                        |

Errors carry known OAuth error codes only and URLs as their origin, never
`error_description`, a token, or a URL's path, query or user info.
Revocation authenticates the way the server announces for its revocation
endpoint, `client_secret_basic` when it says nothing (RFC 8414).
Token exchange (RFC 8693), ID-JAG and refresh tokens kept in the
customer's vault are not part of this module.

### Tests

MSW plays the OAuth servers and the
failing secret sources; the contract tests of the client run against `startFakeSecretSource` of `@fundusstack/testing-sdk/fakes`
and check its answers against `openapi/secretSource.v1.json`.

## `/mail`

The contract of the **mail service**, through which the platform hands over its system mails (sign-in codes,
invitations, welcome mails, the reminder of deletions), and the code both sides share: the signed client that
`service-platform` posts with, and what a mail service needs to receive a mail. The platform knows neither SMTP nor
any mail provider; the one mail service of an installation does, whether it is an extension of Fundus or one a
customer writes.

How to write a mail service, in any language: [the guide](../../.docs/mail-service.md). The contract itself is
[`openapi/mailService.v1.json`](./openapi/mailService.v1.json), exported as `@fundusstack/server-sdk/mail/mailService.v1.json`.

| Export                            | Purpose                                                                                                                                                                                                                                                           |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `receiveMail`                     | For a mail service: reads a `POST /mails` as the contract asks, signature first, then the document (`data.id` must equal `webhook-id`), then the expiry. An `IResult` of the `IMail`, or `unauthenticated` (401), `invalid_request` (400) or `mail_expired` (422) |
| `verifyMailServiceRequest`        | For a mail service: the Standard Webhooks signature of any request, `GET /status` included: headers present, timestamp within 5 minutes, one matching `v1` signature. `webhook-id`, or `unauthenticated`                                                          |
| `isMailExpired`                   | Whether `expiresAt` has come; a mail service that delivers from a queue of its own asks right before it sends                                                                                                                                                     |
| `MAIL_SERVICE_STATUS`             | The body a mail service answers `GET /status` with                                                                                                                                                                                                                |
| `createMailServiceClient`         | For `service-platform`: the signed client of the mail service, `status()` and `send(mail)`; `invalid_config` for an unusable URL or secret                                                                                                                        |
| `mailSchema`, `mailAddressSchema` | zod schemas of a mail and of an address with its display name                                                                                                                                                                                                     |
| `MAIL_KINDS`                      | The kinds of mail of version 1.0: `sign-in-code`, `invitation`, `welcome`, `deletion-reminder`                                                                                                                                                                    |
| `MAIL_SERVICE_CONTRACT_VERSION`   | The `info.version` of the contract this package implements, `1.0.0`                                                                                                                                                                                               |
| `MAIL_REQUEST_TOLERANCE_SECONDS`  | How far `webhook-timestamp` may be from the clock of the mail service: 300                                                                                                                                                                                        |
| Types                             | `IMail`, `IMailAddress`, `IMailKind`, `IMailServiceClient`, `IMailServiceClientConfig`, `IMailServiceFetch`, `IMailServiceStatus`, `IMailHandoverError`, `IReceiveMailArgs`, `IVerifyMailServiceRequestArgs`                                                      |

The signature is that of the webhooks of the platform: `signWebhook` and `verifyWebhookSignature` of
`@fundusstack/server-sdk/webhooks`, with the secret of the configuration (`whsec_` and at least 24 bytes in base64).

### A mail service

A mail service is a service of its own, an extension (`extensions/service-<name>`) or one of a customer. Its route of
`POST /mails` hands the raw body and the headers to `receiveMail`, throws its error with `toHttpError` of `@fundusstack/server-sdk/http` (the HTTP layer answers it with the
status of the error code), and delivers the mail once per ID:

```ts
import { receiveMail } from "@fundusstack/server-sdk/mail";

const mail = receiveMail({
  secret,
  headers: Object.fromEntries(request.headers),
  body: await request.text(),
});
if (!mail.isOk) throw toHttpError(mail.error); // of @fundusstack/server-sdk/http
if (await alreadySent(mail.value.id)) return new Response(null, { status: 202 });
await deliver(mail.value); // the provider's error decides: 422 mail_refused, 429 rate_limited or 503 unavailable
return new Response(null, { status: 202 });
```

The body must be the exact bytes received: the signature covers them. `receiveMail` drops members it does not know
and accepts kinds it does not know, as the contract requires of version 1. It never puts the content or an address
into an error. Remembering IDs is the mail service's own job: it keeps them at least until `expiresAt`.

### The platform

`createMailServiceClient` signs every request with a fresh timestamp and posts a mail with its ID as `webhook-id`, so a
mail that is posted again is recognised. `send` answers success when the mail is handed over (`2xx`), `mail_refused`
for good (`400`, `413`, `415`, `422`, or a mail outside the contract, which is not sent), and
`mail_service_unavailable` otherwise, with `retryAfterSeconds` when the mail service sent `Retry-After`. When to try
again, and when to give a mail up, is the caller's choice; the client neither waits nor retries. `status` answers the
version of the contract, `mail_service_auth_failed` when the mail service refuses the signature,
`mail_service_rejected` for an answer outside version 1, or `mail_service_unavailable`.

The URL must be HTTPS, or HTTP to an address inside the installation (`isInternalAddress` of `@fundusstack/server-sdk/secrets`);
requests time out after 10 seconds and never follow redirects.

### Versions of the contract

Within version 1, only new kinds of mail and new optional attributes are added. A change that breaks a mail service is
a new document `mailService.v2.json`. Once the document of version 1.0.0 or higher is on `main`, the push checks
(`pnpm openapi:breaking`) and `pnpm check:commits` run `oasdiff breaking` against it, as they do for the APIs of
released services.

### Tests

The signature (valid, wrong, missing, old, a changed body, several during a
change of the secret), the documents a mail service accepts and refuses, and the client against a mail service built
from this package, with every request and answer checked against the contract.

## `/mtls`

Mutual TLS for Fundus services: certificate authorities and the certificates
they issue, the options of a server that requires a client certificate, and
clients that present one. Certificates and keys come from files that are read
again when they change, so a renewed certificate is used without a restart.
Private keys are never reachable from an object of this package: logging or
serialising one shows no key.

| Export                       | Purpose                                                                                                         |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `createCertificateAuthority` | A new authority: ECDSA P-256 key and a self-signed certificate that signs end-entity certificates only          |
| `issueCertificate`           | A certificate of an authority with a new key, for a TLS client, server or both, with DNS names, IPs and URIs    |
| `revealPrivateKey`           | The PKCS #8 PEM of a key, to store it encrypted or to write it to a file; never log it                          |
| `readPrivateKey`             | A key from PEM, e.g. the stored key of an authority                                                             |
| `tlsFilesSchema`             | zod schema of the TLS files in `fundus.config.yaml`: `certificateFile`, `privateKeyFile`, `authorityFile`, …    |
| `loadTlsIdentity`            | Reads the files, checks that key and certificate belong together, and reads them again after a change           |
| `createMtlsServerOptions`    | Options of a Node.js HTTPS server that asks for a client certificate of the authority and follows renewed files |
| `isAuthorizedPeer`           | Whether the socket of a request presented a client certificate of a trusted authority                           |
| `peerCommonNameOf`           | The common name of an authorized peer's client certificate, e.g. `service-proxy`                                |
| `createMtlsAgent`            | `node:https` agents that present the certificate and trust only the authority; a new agent after a renewal      |
| `createMtlsFetch`            | A `fetch` over mutual TLS (undici) that refuses every `http:` URL; a body may be a stream (`duplex: "half"`)    |
| `createCertificateRequest`   | A new ECDSA P-256 key and a signed PKCS #10 request for it; the key stays with its maker                        |
| `signCertificateRequest`     | Signs a request with an authority, under the subject, names and usages the authority chooses                    |
| `createRenewingCertificate`  | A client certificate whose key never leaves the process, renewed by request after two thirds of its life        |
| `createClientAgent`          | A `node:https` agent with such a certificate that trusts the given authorities, or the public ones              |
| Types                        | `ICertificateAuthority`, `IIssuedCertificate`, `IPrivateKey`, `ITlsFiles`, `ITlsIdentity`, `IMtlsAgent`, …      |

The agents and `createMtlsFetch` close a kept-alive connection after
`IDLE_CONNECTION_TIMEOUT_MS` (1 s) unused, before a server closes it.
`createMtlsFetch` also sends a request once more on a new connection when its
connection breaks before the answer (`ECONNRESET`, closed by the server), if
the request can be replayed: an idempotent method (`GET`, `HEAD`, `OPTIONS`,
`PUT`, `DELETE`) or an `Idempotency-Key`, and a body that is not a stream.

### Files

```yaml
platform:
  http:
    tls: # tlsFilesSchema
      certificateFile: /etc/fundus-tls/tls.crt # the service's certificate
      privateKeyFile: /etc/fundus-tls/tls.key # its key
      authorityFile: /etc/fundus-tls/ca.crt # the authority of its peers
      reloadInterval: 1m # how often the files are checked for a change
```

The three files are those of a Kubernetes Secret that cert-manager writes
(`tls.crt`, `tls.key`, `ca.crt`). Mount the Secret as a folder, not with
`subPath`, so that a renewal reaches the running container. A change that
cannot be read, such as a certificate written before its key, is reported to
`onReloadFailure`, and the identity keeps its files until the next check.

```ts
const identity = loadTlsIdentity({ files: config.http.tls, onReloadFailure: (error) => logger.warn(…) });
if (!identity.isOk) return identity; // invalid_config: the service must not start without TLS

// Server: every connection that names the server (SNI) gets the current files.
const options = createMtlsServerOptions({ identity: identity.value });
https.createServer(options, handler);

// Client: new connections use a renewed certificate, running requests finish on the old one.
const agent = createMtlsAgent(identity.value);
https.request(url, { agent: agent?.current(), servername: url.hostname });
const internal = createMtlsFetch(identity.value);
await internal?.fetch("https://platform:3000/api/platform/v1/health/ready");
```

- **No fallback to plain HTTP.** A client of this package refuses an `http:`
  URL, and a server with these options serves only TLS.
- **Peers.** The server trusts only the authority of `authorityFile`; the
  client accepts a server only with a certificate of that authority for the
  host name it asked for. With `shouldRejectInHandshake: false` the handshake
  completes without a certificate, and the service refuses every request
  whose peer `isAuthorizedPeer` does not accept, except what it chooses to
  serve without one, such as a health check of the kubelet.
- **Rotation.** Keep the authority and renew the certificates with an
  overlap (cert-manager's `renewBefore`): the old certificate stays valid
  while every service picks up the new one.
- **Algorithms.** ECDSA P-256 with SHA-256 for every key and signature; TLS 1.2
  or later. A certificate is valid from five minutes before its issue, for a
  peer whose clock is behind.

### Authorities and certificates

```ts
const authority = await createCertificateAuthority({
  commonName: "Fundus internal authority",
  validForMs: TEN_YEARS,
});
const issued = await issueCertificate({
  authority,
  commonName: "service-platform",
  usages: ["server", "client"],
  dnsNames: ["platform"],
  validForMs: NINETY_DAYS,
});
const stored = encryptSecret({
  keyRing,
  plaintext: revealPrivateKey(authority.privateKey).value,
  associatedData,
});
```

`@peculiar/x509` builds the certificates. The package loads it, and the Reflect polyfill it needs (`reflect-metadata`),
with a dynamic import when a certificate is built: a bundler may otherwise run the polyfill, a CommonJS module, after
x509.

### Certificates whose key stays where it is used

```ts
// At the proxy: one renewing certificate per tenant, signed by the tenant's authority in service-platform.
const certificate = createRenewingCertificate({
  commonName: `tenant ${tenantId}`,
  requestCertificate: (request) => askThePlatformToSign(tenantId, request), // IResult of the PEM
  onRenewalFailure: (error) => logger.warn("client certificate not renewed", { code: error.code }),
});
const current = await certificate.current(); // at once while valid; renewal runs in the background
const agent = createClientAgent({ certificate: current.value, authorities: [uploadedAuthority] });

// At the authority: the subject and usages are the authority's choice, never the request's.
const signed = await signCertificateRequest({
  authority,
  request,
  commonName,
  usages: ["client"],
  validForMs,
});
```

A renewal creates a new key. Until it is signed, the old certificate is used, so no request waits; only without a
valid certificate does a request wait for the authority. Keep one agent per peer and certificate `version`, so that a
connection never carries the certificate of another tenant.

### Tests

`pnpm test` runs a server that trusts only one authority and
refuses the client of another and a client without a certificate, a client
refuses a server of another authority, and certificates of server and client
rotate during running traffic without a lost request. With certificate requests: a server that trusts only tenant A
refuses the client certificate of tenant B, and a client certificate renews during running traffic without a lost
request.

## `/static`

The server of the images that serve a build as static files: the host
`app-platform` and the modules of products. It serves only mutual TLS with the
internal authority of the installation when it has TLS files, reads renewed
files without a restart (`@fundusstack/server-sdk/mtls`), and answers the health checks
of the kubelet without a client certificate.

| Export                     | Purpose                                                                                                      |
| -------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `staticServerConfigSchema` | zod schema of its section of `fundus.config.yaml`: `directory`, `port`, `fallback`, `immutablePrefix`, `tls` |
| `startStaticServer`        | Starts the server for a configuration; `invalid_config` when the TLS files cannot be read                    |
| `runStaticServer`          | The main function of an image: reads its section over the image's defaults, starts, stops on `SIGTERM`       |
| `answerOf`                 | What the server answers to a path, without a server: for tests and other servers                             |
| Types                      | `IStaticServerConfig`, `IStartStaticServerArgs`, `IStaticServer`, `IStaticAnswer`                            |

### Answers

- **Files** of the build other than HTML, with the media type of their extension, `X-Content-Type-Options: nosniff`,
  an `ETag` and `Last-Modified` (`304` when the client has the file). Below `immutablePrefix` (`/static/`)
  `Cache-Control: public, max-age=31536000, immutable`, as their names carry a hash; else `no-cache`.
- **A missing file** with an extension below `immutablePrefix` is `404`. Every other path is the app shell
  `fallback` (`index.html`) with `no-store`, so the router of the app handles it; without `fallback` it is `404`.
- A path that leaves the directory, also percent-encoded, is `400`; a method but `GET` and `HEAD` is `405`.
- **Mutual TLS.** With `tls` it serves only HTTPS, asks every client for a certificate of the authority of
  `authorityFile` and answers `403` to a client without one, but `/health/live` and `/health/ready`, which the kubelet
  probes without a certificate. Without `tls` it serves plain HTTP, for development.

It logs nothing per request: the proxy writes the one access log of the installation.

### In an image

`pnpm --filter @fundusstack/server-sdk build:bundle` writes `bundle/static.js` with every dependency, so the image
needs Node.js alone. The image's start file calls `runStaticServer` with the section and the image's own settings:

```js
import { runStaticServer } from "./static-server.js";

const started = await runStaticServer({
  section: "appPlatform",
  defaults: { directory: "/srv", fallback: "index.html", immutablePrefix: "/static/", port: 8080 },
  service: { name: "app-platform", version: process.env.FUNDUS_VERSION ?? "0.0.0-dev" },
});
if (!started.isOk) process.exit(1);
```

```yaml
# fundus.config.yaml that an installation mounts
appPlatform:
  tls:
    certificateFile: /etc/fundus-tls/tls.crt
    privateKeyFile: /etc/fundus-tls/tls.key
    authorityFile: /etc/fundus-tls/ca.crt
```

## `/approvals`

Approval requests with configurable four-eyes decisions, as pure domain
rules. The product stores requests in its own tables (there is
no shared database package), owns the transaction and emits the
`IEventEnvelope`. Who may approve is the product's SpiceDB permission check,
made before it calls this package.

| Export                    | Purpose                                                                                                                 |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `createApprovalRequest`   | New `pending` request for a subject, with requester, reason, policy and optional expiry; change `requested`             |
| `approveApprovalRequest`  | Records an approval; change `approved` once `requiredApprovals` different principals approved, else `approval_recorded` |
| `rejectApprovalRequest`   | Records a rejection; one rejection closes the request as `rejected`                                                     |
| `withdrawApprovalRequest` | Closes a pending request as `withdrawn`, with an optional reason                                                        |
| `expireApprovalRequest`   | Closes a pending request past `expiresAt` as `expired` (for the product's worker)                                       |
| `approvalStatusAt`        | Status to show at a time: a pending request past its expiry shows as `expired`                                          |
| Types                     | `IApprovalRequest`, `IApprovalPolicy`, `IApprovalDecision`, `IApprovalChange`, `IApprovalFailure`, inputs and unions    |

Every state-changing function takes one input object, never changes the
request it is given and returns an `IResult` from `@fundusstack/platform-sdk/core`: an `IApprovalChange`
(the new record to save, the change `kind`, `actor`, `occurredAt` and the
`decision`), or an `IApprovalFailure` with a stable `code`. Actors are copied
into the record, so later changes to the caller's objects do not change it.
`approvalStatusAt(request, now?)` is a query and returns the status as an `IResult` too.

### Policy

Each request stores the `IApprovalPolicy` it was created with:

| Field               | Values                            | Meaning                                                                           |
| ------------------- | --------------------------------- | --------------------------------------------------------------------------------- |
| `requiredApprovals` | integer 1–100                     | Different principals that must approve                                            |
| `separation`        | `four_eyes`, `none`               | `four_eyes`: the requester may not decide; `none`: allowed, `isByRequester: true` |
| `decisionReason`    | `always`, `rejection`, `optional` | When a decision needs a reason                                                    |

### Rules and failures

| Code                    | When                                                                                                                                         |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `invalid_request`       | Blank tenant, subject or reason; unknown policy value or bad `requiredApprovals` (also on a stored request); past `expiresAt`; invalid `now` |
| `tenant_mismatch`       | The acting principal's (or expiry worker's) `tenantId` is not the request's                                                                  |
| `request_closed`        | The request is no longer `pending`                                                                                                           |
| `request_expired`       | The request is pending but at or past `expiresAt`; expire it instead                                                                         |
| `not_expired`           | `expireApprovalRequest` before `expiresAt`, or for a request without one                                                                     |
| `approver_is_requester` | `four_eyes` and the requester approves or rejects                                                                                            |
| `already_decided`       | The principal has already approved or rejected this request                                                                                  |
| `reason_required`       | The policy requires a reason for this decision                                                                                               |

The requester is an `IActor`: a principal, or `{ type: "system" }` for a
request the product raises itself. A system request has no requester id;
under `four_eyes` any principal of the tenant may decide it, and no
decision on it counts as `isByRequester`.

Principals are compared by `IActor.type` and `IActor.id`. Pass the
`tenantId` from the verified request JWT; the package refuses principals of
another tenant as a second line of defence behind the product's
repository filter.

Policy values this package does not know (from configuration, or stored by
a newer version) fail closed with `invalid_request`, both when creating a
request and when deciding a stored one. Each principal counts once towards
`requiredApprovals`. A stored `expiresAt` that is not a canonical ISO 8601
UTC time counts as expired. `approvalStatusAt` fails with `invalid_request` for an
invalid `now`.

### Usage

Load the request **with a row lock** (`SELECT … FOR UPDATE`, or an
optimistic version check with reload and retry), apply the change, and save
it with its outbox event in the same transaction. Without the lock, two
concurrent decisions on the same snapshot can lose a vote or emit both an
approval and a rejection.

```ts
import { createEvent } from "@fundusstack/platform-sdk/core";
import { approveApprovalRequest } from "@fundusstack/server-sdk/approvals";

await db.transaction(async (tx) => {
  // The repository filters by the JWT's tenant and locks the row.
  const request = await approvals.findForUpdate(tx, { tenantId, id });
  if (!request) throw notFound();
  const result = approveApprovalRequest({ request, approver: actor, tenantId, reason });
  // tenant_mismatch → 404, input errors → 400, everything else → 409.
  if (!result.isOk) throw toHttpError(result.error);
  const change = result.value;
  await approvals.save(tx, change.request);
  await outbox.emitEvent(tx, {
    type: change.kind === "approved" ? "gateway.server.approved" : "gateway.server.approval_recorded",
    actor: change.actor,
    data: { approvalId: change.request.id, decision: change.decision },
  });
});
```

Not part of this package yet: approval channels (Teams, Slack, ServiceNow)
and blocking runtime approvals of tool calls (they need an extension point).

## `/pseudonymization`

Pseudonyms for people in the records and events of a Fundus product.
Usage by people is recorded under a random pseudonym; who is behind it is
only visible after a four-eyes approval, and deleting a user makes their
usage unlinkable. A works council can agree to that (German Works
Constitution Act §87(1) No. 6).

The product keeps the mapping in its own database; this package gives it
the tables, the scheme and every operation on them, so products do not
build it.

Every function and every method that can fail returns an `IResult` of
`@fundusstack/platform-sdk/core` (a `Promise` of one when it is asynchronous) and never
throws. A `IPseudonymKeys` or `IErasureJournal` of the product's own returns
results too, except `versionsOf`.

| Export                           | Purpose                                                                                                                                                    |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `createPseudonymizer`            | `assign`, `reidentify`, `forget`, `keyVersions`, `startKeyRotation`, `rotateKeys`, `replayErasureJournal`, `purgeTenant`, `finishTenantPurge`              |
| `createSqlPseudonymKeys`         | The `IPseudonymKeys` in the product database: a key per tenant, generated on first use, encrypted with the tenant's data key; `importKey`, `reEncryptKeys` |
| `pseudonymMigrationSql`          | SQL of the mapping, key versions and used approvals tables, with forced row-level security                                                                 |
| `pseudonymTenantKeyMigrationSql` | SQL of the table of the encrypted tenant keys, with forced row-level security                                                                              |
| `erasureJournalMigrationSql`     | SQL of the erasure journal, for a database outside the product database's backups                                                                          |
| `createSqlErasureJournal`        | The `IErasureJournal` in that database                                                                                                                     |
| `createPseudonym`                | A new random `psn_…` (26 lowercase Crockford base32 characters, 130 bits)                                                                                  |
| `isPseudonym`                    | Whether a value has the form of a pseudonym                                                                                                                |
| `pseudonymousActor`              | `{ type: "user", id: "psn_…" }` for a pseudonymised event; refuses a user id                                                                               |
| `reidentificationSubjectType`    | `"pseudonym"`: the `subject.type` of a re-identification approval request                                                                                  |
| Types                            | `IPseudonymizer`, `IPseudonymSql`, `IPseudonymKeys`, `ISqlPseudonymKeys`, `IErasureJournal`, inputs and results                                            |

### Scheme

- **Pseudonym.** Random, not derived from the user id and not
  time-sortable; one per user, tenant and product, stable while the
  mapping row exists.
- **Mapping row** `(tenant_id, pseudonym, subject, lookup, key_version, created_at)`:
  `subject` is the user id under AES-256-GCM, `v1.<nonce>.<ciphertext and tag>`,
  with a row key derived (HKDF-SHA-256) from the tenant key version and the
  pseudonym, and tenant, pseudonym and key version as associated data.
  `lookup` is a blind index (HMAC-SHA-256 under a lookup key derived from
  the tenant key), unique per tenant. It is no identifier anywhere else;
  only the erasure journal keeps a copy of an erased subject's `lookup`.
- **Subject lock.** Assignment, erasure and the rotation job take a
  transaction-scoped advisory lock derived from the subject's `lookup`
  under the current key version, after reading the active key versions
  `FOR SHARE`. Erasure, rotation and a subject's first use take it
  exclusively, so none of them interleave for one subject; assignments that
  find a pseudonym share it and only wait for those. Do not `assign` and
  then `forget` or `reidentify` the same subject in one transaction: two
  that raise the shared lock deadlock.

### Setting up

```ts
import { createDataKeys, createKeyManagement } from "@fundusstack/server-sdk/secrets";
import {
  createPseudonymizer,
  createSqlErasureJournal,
  createSqlPseudonymKeys,
} from "@fundusstack/server-sdk/pseudonymization";

const tables = { schema: "gateway", prefix: "audit_pseudonym" };
// The data keys the service encrypts its other secrets of a tenant with.
const keyManagement = createKeyManagement(config.keyManagement);
if (!keyManagement.isOk) return keyManagement;
const dataKeys = createDataKeys({
  keyManagement: keyManagement.value,
  store: dataKeyStore, // a DataKeyStore over a table of the service's own schema
  cacheTtlMs: 60_000,
});

const keys = createSqlPseudonymKeys({ tables, dataKeys });
if (!keys.isOk) return keys;
const journal = createSqlErasureJournal({
  tables: { schema: "gateway_journal" },
  inTenantTransaction: (tenantId, work) => withJournalTenantTransaction(tenantId, work),
});
if (!journal.isOk) return journal;
const created = createPseudonymizer({
  tables,
  keys: keys.value,
  journal: journal.value,
  slug: "gateway",
});
if (!created.isOk) return created;
const pseudonymizer = created.value;
```

- **Tables.** Put `pseudonymMigrationSql({ schema, prefix, applicationRole })`
  and `pseudonymTenantKeyMigrationSql` with the same values into custom
  migrations of the product database (`drizzle-kit generate --custom`), and
  `erasureJournalMigrationSql` into one of the journal's database.
- **The journal lives outside the product database's backups** (its own
  database, given by reference in the product configuration), kept as long
  as the longest backup retention plus a margin (`prune`).
- **`sql`** is the product's tenant transaction: READ COMMITTED (the
  default), `app.tenant_id` set to the tenant, adapted to `IPseudonymSql`,
  e.g. for postgres.js `{ query: (text, parameters) => transaction.unsafe(text, [...parameters]) }`.
  Every call checks that `app.tenant_id` is the call's tenant. A failed
  result means: roll the transaction back.
- **One subject per transaction.** `assign`, `forget` and `reidentify` hold
  the subject lock until commit; two transactions that each lock two
  subjects in opposite order deadlock. Assign once per request.

### Tenant keys

- **One key per tenant and version**, 32 random bytes that
  `createSqlPseudonymKeys` generates when the tenant is first used and on
  every rotation. No configuration names a tenant or a key.
- **Envelope encrypted.** `<prefix>_tenant_key` holds each key encrypted with
  the data key of the tenant (`@fundusstack/server-sdk/secrets`), bound to the tenant and
  the version; the master key of the key management protects the data keys. A
  key is written in the product's transaction, together with what it protects,
  and backed up and restored with it.
- **Connections.** `dataKeys.keyRingOf` is called inside the product's
  transaction, so the `IDataKeyStore` needs a connection of its own: with the
  same pool, busy transactions can wait for each other.
- **A missing key is never replaced** for a tenant that has mappings: the call
  fails with `pseudonym_key_missing`, because a new key would not fit them.
  Losing the keys or the data keys makes every pseudonym of the tenant
  unlinkable.
- **Data key rotation.** After `dataKeys.rotate(tenantId)`, once the new data
  key is active (twice `cacheTtlMs`), run
  `keys.reEncryptKeys({ sql, tenantId })`; the keys and pseudonyms stay.

### Recording usage

```ts
const pseudonym = await pseudonymizer.assign({ sql, tenantId, userId: jwt.sub });
if (!pseudonym.isOk) return pseudonym; // roll the transaction back
const actor = pseudonymousActor(pseudonym.value);
if (!actor.isOk) return actor;
await auditRecords.insert(sql, { tenantId, pseudonym: pseudonym.value, tool, outcome });
await outbox.emitEvent(transaction, { type: "gateway.tool.called", actor: actor.value, data });
```

Store the pseudonym, never the user id, in records of pseudonymised usage.
In a pseudonymised event, `data` carries no user id, email address, name or
id of an object that resolves to the person, `audience` has no `user` entry
for them, and the event has no `act`. Request and trace ids of their
requests stay out of the event; logs name the pseudonym.
`pseudonym_subject_erased` (403): the user was deleted; refuse the request.

### Re-identification

The product creates the approval request with `@fundusstack/server-sdk/approvals`:
subject `{ type: reidentificationSubjectType, id: pseudonym }`, policy
`separation: "four_eyes"`, a reason, and the requester holding the
product's re-identification permission; someone else with the approval
permission approves. Requester and counted approvers must be people
(`user` actors, not pseudonyms); service accounts never count. An
approval is usable once, for 24 hours after it was approved
(`approvalMaxAgeMs`). Then, as the requester:

```ts
const approval = await approvals.find(sql, { tenantId, id }); // the product's table, tenant-filtered
const reidentified = await pseudonymizer.reidentify({
  sql,
  tenantId,
  pseudonym,
  approval,
  requester: actor,
});
if (!reidentified.isOk) return reidentified; // roll the transaction back
const { userId, event } = reidentified.value;
await outbox.add(sql, event);
return { userId }; // shown to the requester once; never logged or stored
```

| Code                            | Status | When                                                                                                                                                                                                                                                   |
| ------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `reidentification_not_approved` | 409    | Another tenant or pseudonym, not `approved`, not `four_eyes`, too few approvals by people other than the requester, the caller is not the requester or no person, or the approval is older than `approvalMaxAgeMs` or from before `approvalsValidFrom` |
| `approval_already_used`         | 409    | The approval was used before: each approval re-identifies once                                                                                                                                                                                         |
| `pseudonym_not_found`           | 404    | No mapping row, or the erasure journal lists the subject; the approval stays unused                                                                                                                                                                    |

The event `<slug>.pseudonym.reidentified` has the requester as
`actor` and only `{ approvalId }` as `data`: neither the pseudonym nor the
reason, so it cannot pair a person with a pseudonym.

### Erasure and tenant purge

```ts
// Each call returns a result; the transaction rolls back when it failed and the event is retried.
// On platform.user.deleted (signature verified, tenant from the event):
await pseudonymizer.forget({ sql, tenantId: event.tenantId, userId: event.data.userId });

// On platform.tenant.purge_due, and on platform.product.purge_due for this product:
await inTenantTransaction(tenantId, (sql) => pseudonymizer.purgeTenant({ sql, tenantId })); // committed
await inTenantTransaction(tenantId, (sql) => pseudonymizer.finishTenantPurge({ sql, tenantId }));
await dataKeys.remove(tenantId); // last, once no secret of the tenant is left in this service
// Then confirm the deletion to the platform.
```

Both events mean the same for the pseudonymization: the product deletes
everything it holds of the tenant, for `platform.tenant.purge_due` because the
tenant is deleted, for `platform.product.purge_due` because the product was
disabled for the tenant.

`purgeTenant` marks the tenant purged and deletes its mapping, its used
approvals and its tenant keys in one transaction: from then on its operations
fail with `tenant_purged` (409) and `forget` answers `deleted: false`, even
for a first use that was in flight. `finishTenantPurge`, in a new
transaction, purges the journal last and lifts the mark; it is `bad_request`
without a mark. The whole sequence can be repeated, so a redelivered event or
a crash in between loses nothing. If the product is enabled again later, the
tenant starts with a new key. Backups of the product database still hold the
rows, the encrypted keys and the data keys until they age out.

`forget` journals the subject first, under every stored key version, and then
deletes its mapping row, under the subject lock; it is idempotent and fences
the user from getting a new pseudonym, even one never seen before. Recorded
usage keeps the pseudonym.
A backup taken before still holds the row until it ages out.
`reidentify` also takes the subject lock and checks the journal, so even a
row left by an erasure whose transaction rolled back is not disclosed.

**After a restore**, before serving any request: set
`approvalsValidFrom` to the time of the restore (the record that an approval
was used may not be in the backup, and approved requests cannot be
withdrawn), and call `replayErasureJournal` for every tenant. A restore may
bring back older keys than the journal names; the replay recognises each
subject under the versions the backup holds.

### Rotating a tenant key

1. `startKeyRotation({ sql, tenantId, version: 2 })` generates the new key and
   new rows use it; `rotation_running` (409) while a rotation is not finished.
2. Run `rotateKeys({ sql, tenantId })` in a job, one transaction per call,
   until it returns `done: true`. Pseudonyms do not change.

Old versions stay stored until the tenant purge: restored backups and journal
entries may need them.

### Moving existing keys

A service that held the tenant keys itself, such as the gateway with
`audit.pseudonymKeys`, moves them with `importKey`. Pseudonyms, mapping rows
and journal entries stay as they are.

1. Add the table of `pseudonymTenantKeyMigrationSql` in a migration, and set up
   the data keys and the key management.
2. Before the service serves, for every tenant that has a row in
   `<prefix>_key` or journal entries, import every version up to the current
   one that was held, in that tenant's transaction:
   `keys.importKey({ sql, tenantId, version, key })`. A key that several tenants
   shared is imported once for each. Importing again changes nothing; another
   key for a stored version is `conflict`.
3. A service that cannot list its tenants, and never rotated a key, imports on
   demand instead: wrap `keyOf` so that a version that is not stored is
   imported from the old place.
4. Keep the old keys until no backup from before the move is in retention: a
   restored one holds no stored keys, so import them again. Then delete them
   from the old place.

A tenant with mappings whose key was not imported fails with
`pseudonym_key_missing`; it never gets a new key instead.

### Decisions

- Assignment, erasure and rotation emit no event of their own: they are
  bookkeeping of the mapping; the usage and the platform's `platform.user.deleted`
  are the events. Re-identification emits one.
- One approval re-identifies once (`<prefix>_reidentification`), so an
  approval cannot be replayed.
- The journal is appended before the mapping row is deleted: if the
  product's transaction rolls back afterwards, the user stays fenced and a
  retry of `forget` deletes the row.
