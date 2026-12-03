# @funduslabs/server

## 0.5.0

### Minor Changes

- 03ce4e5: `createIdempotencyRouteMiddleware` takes `replay: "conflict"` for answers that carry credentials or secrets shown once: no response is stored, only that the request was answered, and a retry with the same `Idempotency-Key` is `409` `conflict` (ADR 0014 §6.3). `IdempotencyRecord` gains `withheld`.

## 0.4.0

### Minor Changes

- cd1f329: Add `createProtectedAddressGuard`: an address guard that also refuses the service's own infrastructure, resolved at start and periodically (one resolution at a time, last snapshot served, abortable first wait, `outbound_guard_unavailable` until every protected host was resolved once). `createAddressGuard` takes `nat64Prefixes` (network-specific `/96` prefixes) and now reads embedded IPv4 from every notation of the IPv4-mapped, IPv4-compatible and NAT64 well-known prefixes, and ignores the zone of a link-local address.

### Patch Changes

- 3e7ef7d: The address guard refuses the IPv4 equivalent of a forbidden NAT64 or IPv4-mapped address (a protected host known only by its NAT64 address stays refused over IPv4), and `::1` and `::` keep their IPv6 meaning instead of being read as IPv4-compatible addresses, so `allowLoopback` allows `::1`.

## 0.3.0

### Minor Changes

- ac1d784: Add `createAddressGuard`, `alwaysForbiddenNetworks` and `resolveHostAddresses`: outbound connections checked against server-side request forgery on the exact address dialled (a checked DNS lookup and checked `http`/`https` agents), refusing link-local with the cloud metadata endpoints, loopback and the unspecified addresses always, and the product's own forbidden addresses or networks. Private networks are not refused.

### Patch Changes

- 3538908: The README lists every export of the package, its types included.
- Updated dependencies [3538908]
  - @funduslabs/config@0.1.1
  - @funduslabs/core@0.1.1

## 0.2.0

### Minor Changes

- 5814185: Add OpenTelemetry to the server kit (ADR G-0011 §10):

  - `createTelemetry({ config, build, logger })` sets up a tracer, a meter with the `http.server.request.duration` histogram, OTLP/HTTP export of traces and metrics when `otlp` is configured, and the Prometheus endpoint `GET /metrics` on a port of its own when `prometheus` is. Nothing is registered globally. `telemetry.meter` is where a product registers its own instruments; `shutdown()` flushes and stops everything.
  - `telemetryConfigSchema` is the zod schema of the `telemetry` key a service puts into its section of `fundus.config.yaml` (`otlp.endpoint`, `otlp.headers`, `otlp.exportInterval`, `otlp.sampleRatio`, `prometheus.port`, `prometheus.host`); both parts are off until configured, and the Prometheus endpoint listens on loopback unless `prometheus.host` is set.
  - With `telemetry` in the application context (`ServerApplication.telemetry`, optional), `createRequestFieldsMiddleware` runs every request in a server span that continues the caller's W3C `traceparent`, is named after the `operationId` and carries method, status and `error.type` for server errors (no `url.path`: paths carry caller-controlled values). The span's ids are the request's trace context, so logs (`traceId`), `traceresponse` and `formatTraceparent` name the exported span. The request duration is recorded per operation id, method, status and error type.
  - `createRequestFields` takes the trace context as an optional third argument.

## 0.1.0

### Minor Changes

- 5dc0321: Add `limitIdleTime(stream, { idleTimeoutMs })`: relays a byte stream (a proxied answer, server-sent events) with no limit on its total length, failing with a `TimeoutError` and cancelling the source only when the source stays silent for `idleTimeoutMs` (1 ms up to 2³¹−1 ms, else `RangeError`). It reads with backpressure, cancelling it cancels the source, and the source is unlocked once the relay ends, fails or is cancelled.
- b170d59: Add `@funduslabs/server`, the HTTP layer of code-first services on Nitro file routing and h3 (ADR G-0013 §2, §7), extracted from service-platform:

  - Nitro middlewares and error handler: `createRequestFieldsMiddleware` (request id, trace context, request logger, client address; `X-Request-Id` and `traceresponse`), `logAccess`, `handOverErrors` and `createErrorHandler` for Nitro's `errorHandler` (JSON:API, OAuth or HTML errors); `readRequestFields` and `createRequestFields` give the request fields of a request.
  - Route middleware of an operation: `describeOperation` (`operationId` and `ErrorFormat`), `createIdempotencyRouteMiddleware` (`Idempotency-Key` with an `IdempotencyStore` whose `claim` is atomic, so replicas can share it; `createMemoryIdempotencyStore` for one process) and `createResponseMiddleware` (`406`, writes a handler's `OperationResult` with `ETag`, validates it against its `ResponseDefinition`s when `validateResponses` is on).
  - Input readers with zod: `readValidatedPath`, `readValidatedQuery`, `readValidatedHeaders` and `readValidatedRequestBody` (`400`, `404`, `415`, `428`; a `BodyValidationError` for protocol-specific codes).
  - `handleLiveness`, `handleReadiness` and `handleVersion` for `/health/live`, `/health/ready` and `/version`.
  - The JSON:API helpers (documents, cursors, sort, filters, sparse fieldsets, `ETag`, `If-Match`, validation errors), cookies, bearer tokens and `traceparent`.
  - The application context types `ServerApplication`, `HttpApplication` and `ServerSettings`.

- ba4c97d: Add the product side of the platform JWT (ADR G-0011 §6.7, ADR G-0012 §4) and the shared `Idempotency-Key` store:

  - `createPlatformJwtVerifier` verifies the platform JWT against the configured platform only: the JWKS comes from `<platformUrl>/api/platform/v1/auth/oauth/jwks` (by default the base URL of `issuers`), is cached (`jwksMaxAgeMs`), read again for an unknown `kid` at most once per `jwksRefreshIntervalMs`, and a failed or empty read keeps the keys read before; `iss` must be a tenant issuer of the configured installation, `aud` exactly the product slug, the token RS256, `typ` `JWT` and valid for at most 60 seconds. The result is `valid` with `PlatformJwtClaims`, `invalid` or `unavailable` (JWKS unreadable).
  - `createProductAuthenticationMiddleware` answers `401` without a valid platform JWT and `503` without a JWKS, and puts the `PlatformCaller` (`tenantId`, principal, acting client, the token, `jti`, `iat`) into the request context; `readPlatformCaller` reads it.
  - `createValkeyIdempotencyStore`, moved from service-platform, shares `Idempotency-Key` records between replicas through any client with the `IdempotencyValkey` commands; keys are namespaced by `service`, so services sharing one Valkey never meet.
  - `verifyJwtOfIssuer` is removed: it trusted any issuer named by the unverified token and fetched its keys on every call.

### Patch Changes

- Updated dependencies [e1678dc]
- Updated dependencies [d9f1fe2]
- Updated dependencies [4b209a6]
  - @funduslabs/core@0.1.0
