# @fundusstack/server

## 0.84.0

### Minor Changes

- Everything in the repository now has one version: every package, image and chart.

## 0.32.2

### Patch Changes

- Updated dependencies [54b0eff]
  - @fundusstack/core@0.21.0
  - @fundusstack/config@0.4.14

## 0.32.1

### Patch Changes

- Updated dependencies [d94c2ce]
  - @fundusstack/core@0.20.0
  - @fundusstack/config@0.4.13

## 0.32.0

### Minor Changes

- 216669a: Limits the size of request bodies: an operation reads at most 1 MiB and answers a larger body with `413` `request_too_large`.
  `describeOperation` takes `maxBodyBytes` for an operation that needs another limit, which also holds for requests with an
  `Idempotency-Key`. `readRequestText` reads a body within that limit for a service's own middlewares.

## 0.31.0

### Minor Changes

- 5f1fa7f: `clientNetworkOf` returns what a limit per client address counts by: the IPv4 address, or the /64 network of an IPv6 address.

## 0.30.2

### Patch Changes

- Updated dependencies [0c47665]
- Updated dependencies [ea9efee]
  - @fundusstack/core@0.19.0
  - @fundusstack/config@0.4.12

## 0.30.1

### Patch Changes

- Updated dependencies [100783f]
  - @fundusstack/core@0.18.0
  - @fundusstack/config@0.4.11

## 0.30.0

### Minor Changes

- a8ed801: `addressAuthorityKeysOf`, `ADDRESS_AUTHORITY_CACHE_MS` and `ADDRESS_AUTHORITY_CHANGE_MS`: the Valkey keys and lifetimes that `service-gateway` and `service-platform` share for the certificate authorities registered for addresses.

## 0.29.1

### Patch Changes

- eeda938: The documentation of `meta` names `meta.credential`, the place of an issued credential.
- Updated dependencies [6fe8b99]
  - @fundusstack/core@0.17.0
  - @fundusstack/config@0.4.10

## 0.29.0

### Minor Changes

- dd13c6c: `IRequestError` and `IErrorDetail` have `meta`: facts for a program beyond the code, shown in `meta` of the JSON:API error beside the trace id.

### Patch Changes

- Updated dependencies [c1f727c]
  - @fundusstack/core@0.16.0
  - @fundusstack/config@0.4.9

## 0.28.0

### Minor Changes

- 454d7eb: `runIdempotentRequest` takes `fingerprintKeyOf`, a secret key that makes the stored fingerprint of a request an HMAC. Use it for bodies that carry a secret, whose plain hash could be guessed.

### Patch Changes

- Updated dependencies [3793c26]
  - @fundusstack/core@0.15.0
  - @fundusstack/config@0.4.8

## 0.27.3

### Patch Changes

- Updated dependencies [f7db930]
  - @fundusstack/core@0.14.0
  - @fundusstack/config@0.4.7

## 0.27.2

### Patch Changes

- Updated dependencies [a728840]
  - @fundusstack/core@0.13.0
  - @fundusstack/config@0.4.6

## 0.27.1

### Patch Changes

- Updated dependencies [9e3c5cb]
  - @fundusstack/core@0.12.0
  - @fundusstack/config@0.4.5

## 0.27.0

### Minor Changes

- 24975f3: The span and the `http.server.request.duration` of a request carry `server.port`, the local port the request arrived on (`server_port` on the Prometheus endpoint). A service with more than one server, such as `service-gateway` with its way out, can now tell their requests apart: until now the `502`s of way-out calls to unreachable targets were counted together with the `502`s of the public port.

## 0.26.1

### Patch Changes

- Updated dependencies [1d11e96]
  - @fundusstack/core@0.11.0
  - @fundusstack/config@0.4.4

## 0.26.0

### Minor Changes

- 5e89208: Add `filterListRows`, a `readRows` for `readListPage` that keeps only the rows a check lets through (e.g. a tenant-filtered page plus a bulk permission check). It reads chunks along the keyset cursor, each after the last row read, doubling from the page size up to `maxChunkSize` (1000), until the page is full, so the pages stay complete and stable. `readListPage`'s `readRows` may now return a result, whose error fails the page.

## 0.25.0

### Minor Changes

- beaeb1f: The way out trusts the certificate authority of a registered customer service. A call that names a customer service of
  the caller's tenant (`customerService` of `createWayOutFetch`, header `X-Fundus-Customer-Service`) is checked against
  the authority of that service's registration, which `service-platform` returns with the `way-out` lookup, and must stay
  on its registered origin (`400` `invalid_request`); a slug the tenant does not have answers `404` `not_found`.

## 0.24.2

### Patch Changes

- ec38953: Document every parameter and return value of the exported functions and every property of the interfaces in
  JSDoc, and drop citations of old decisions from the comments. No change to the code.

## 0.24.1

### Patch Changes

- 5cc7a13: The address guards, the JWKS cache, `readListPage`, `toOperationResponse` and `fromThrownError` are split into smaller functions, and the package has no type assertions left (07 Code style § 7.7 (5), § 7.9 (1)). The request state and the platform caller are typed keys of h3's `H3EventContext`. `createValkeyIdempotencyStore` checks a stored record with a zod schema and answers a value that is no record with `unavailable`. The JWKS import passes only the public RSA key (`kty`, `n`, `e`) to `importJWK`. Otherwise the API and its behaviour do not change.

## 0.24.0

### Minor Changes

- 74a19c4: Request spans and `http.server.request.duration` record the route as `http.route`, the path template of the OpenAPI document (`/api/platform/v1/webhook-subscriptions/{id}`), never the path with its ids (policy § 10.4 (1), § 10.8 (2)). Breaking: the attribute `fundus.operation_id`, on the Prometheus endpoint the label `fundus_operation_id`, is removed. Dashboards and alerts that select on `fundus_operation_id` select on `http_route` instead. The span is still named after the `operationId`.

## 0.23.0

### Minor Changes

- 8faffda: Every service exposes its metrics, or does not start (policy § 10.2 (1)). Breaking: a Prometheus port that cannot be opened, for example because it is taken, now ends the process with exit code 1 after the error entry `prometheus endpoint cannot listen`; before, the service kept running without metrics.

  - `@fundusstack/server`: `createTelemetry` always opens the Prometheus endpoint. `config.prometheus` of `ICreateTelemetryArgs` is required (`telemetryConfigSchema` always fills it in, by default `0.0.0.0:9464`), and `ITelemetry.prometheusUrl` is a `Promise<string>`, never `undefined`. Tests that create telemetry pass `prometheus: { port: 0, host: "127.0.0.1" }`.
  - `telemetry.prometheus` keeps only `port` and `host`. Give every service on one host or network namespace a port of its own.

## 0.22.0

### Minor Changes

- 5894452: Every error is logged once, and no log entry or answer holds an error's message or a configured name (policy § 10.4 (3), § 10.6).

  - `@fundusstack/server`: `handleReadiness` takes `{ readinessChecks, logger }` (breaking: `logger` is new) and logs every failing check at `warn` (`readiness check failed`, `check`, and `error` for a check that rejects). A check that rejects is shown as `The readiness check <name> failed.` instead of its message.
  - `@fundusstack/events-server`: a failed outbox message stores the error's name and code as `last_error`, not its message.
  - `@fundusstack/static-server`: `service started` no longer names the configured URL.
  - `service-platform`: a tenant webhook delivery that dies is logged at `error` (`tenant webhook delivery is dead`). Log entries no longer name a configured product or internal subscriber, nor the reason of an unusable manifest; the registry entry of the product shows both. A start step that is not done yet no longer shows the message of its last failure in the readiness answer.

- 756b80e: Every line a service writes is a JSON log entry, and every service exposes its metrics (policy § 10.2).

  - The Prometheus endpoint is on by default, on port `9464` of every address (`telemetry.prometheus`; `host` was `127.0.0.1`, and the endpoint was off until configured). Never publish that port with the API; limit who reaches it to Prometheus. The local `fundus.config.yaml` of `service-gateway` uses `127.0.0.1:9465`.
  - New `logProcessErrors({ nitroApp, logger })` of `@fundusstack/server`: logs an unhandled rejection or uncaught exception at `error` with only the error's name, code and stack trace, and stops h3 from printing an error before the error handler logs it. Both services call it in their plugin and replace Nitro's own handlers, which printed the whole error, in `nitro.config.ts` (see the README of `@fundusstack/server`).
  - The HTTP server srvx runs `silent`: no start and stop lines, which were no JSON and ran into the `service stopping` entry.

## 0.21.0

### Minor Changes

- 5f2ea7a: The trace id is the only correlation id (policy § 10.7 (5)). Breaking: no service of the stack reads or returns `X-Request-Id` anymore, and no log entry carries `requestId`.

  - `@fundusstack/server`: `RequestFields.requestId` is removed; the request logger carries `traceId` and `spanId`. `createRequestFieldsMiddleware` and `createErrorHandler` return only `traceresponse`. Quote its trace id instead of the request id.
  - `@fundusstack/module-sdk`: `createPlatformFetch` sends only `traceparent`; its option `requestId` is removed.
  - `service-gateway` and `service-platform` neither set `x-request-id` on a forwarded request nor hold it back on the way out; a client's `X-Request-Id` passes like any other header.
  - `@fundusstack/testing`: `proxyToProduct` no longer sends `x-request-id`.

## 0.20.0

### Minor Changes

- 7c2402b: Breaking for `@fundusstack/server`: names and types follow 07 Code style § 7.6 and § 7.7. Every exported interface and type is named `I<Name>` (`IServerApplication`, `IJsonApiResource`, `IOperationResult`, …); the arguments of a function are `I<Function>Args` (`ListPageInput` → `IReadListPageArgs`, `TelemetryInput` → `ICreateTelemetryArgs`, …), and shared ones have names of their own (`ErrorHandlerInput` → `IErrorHandlerSettings`, `ClientAddressInput` → `IProxiedRequest`, `ListParameterInput` → `IListParameter`); function types are interfaces with a call signature. Booleans: `ServerSettings.validateResponses` → `shouldValidateResponses`, `IdempotencyRecord.withheld` → `isWithheld` (records stored before the upgrade lose the flag; they expire within a day), `allowLoopback` → `isLoopbackAllowed`, the way-out option `refusePrivateNetworks` → `shouldRefusePrivateNetworks`. Constants are in UPPER_SNAKE_CASE. `describeOperation` sets a new request state instead of changing it. The other packages and both services follow the renames.

## 0.19.1

### Patch Changes

- 831a727: `http.trustedProxies` accepts networks in CIDR notation (`10.0.0.0/8`) next to single addresses. The Helm chart already passes the cluster's networks there; until now only an exact address matched, so the client address and scheme behind the gateway were those of the gateway's pod.

## 0.19.0

### Minor Changes

- e23b77d: `createWayOutFetch` takes `refusePrivateNetworks`: the gateway then refuses all private networks for that call and presents no client certificate of the tenant, for a URL someone without an account entered. `WAY_OUT_HEADERS.privateNetworks` names its header, `x-fundus-private-networks`.

## 0.18.3

### Patch Changes

- af86488: Use the renamed types of `@fundusstack/core` (`IEventEnvelope`, `IActor`, `ILogger` and the others of 07 Code style § 7.6). No change in behaviour.
- Updated dependencies [af86488]
  - @fundusstack/core@0.10.0
  - @fundusstack/config@0.4.1

## 0.18.2

### Patch Changes

- Updated dependencies [247031e]
  - @fundusstack/config@0.4.0

## 0.18.1

### Patch Changes

- f2f7f17: Module-level values follow 07 Code style § 7.12: sets of names are `as const` arrays, computed numbers and strings are written as their value, and what was created at import is created on first use: the private address list of webhook checks, the schemas, scenario states and claimed ports of the test helpers (the port claims are released at exit as before, now registered on the first claim). `testing` reads the environment it hands to started services in a `config/` function. The public API is unchanged.
- Updated dependencies [a2320e8]
- Updated dependencies [f2f7f17]
  - @fundusstack/config@0.3.7
  - @fundusstack/core@0.9.1

## 0.18.0

### Minor Changes

- 2147adf: Health and version follow policy 08 § 8.2 (3) and § 8.3 (1) (FUN-250). Breaking:

  - `@fundusstack/server`: `handleLiveness`, `handleReadiness` and `handleVersion` answer JSON:API (`application/vnd.api+json`) with the `ETag` of their resource: `health-checks` `live` and `ready` (`status`, `checks`) and `versions` named by the build (`name`, `version`, `apiVersions`). A failing readiness check is `503` with one error `unavailable` per failing check and every check in `meta.checks`. Serve them at `/api/<slug>/v<N>/health/live`, `…/health/ready` and `…/version`.
  - `@fundusstack/service-platform`: `GET /health/live`, `GET /health/ready` and `GET /version` moved to `/api/platform/v1/health/live`, `/api/platform/v1/health/ready` and `/api/platform/v1/version`; the image's health check and the chart's probes follow.
  - `@fundusstack/service-gateway`: checks the readiness of `service-platform` at its new path; its own `/health/*` and `/version` answer JSON:API.
  - `@fundusstack/testing`: the contract feature `system` calls `getLiveness`, `getReadiness` and `getVersion` by `operationId` (step `the contract tests call {string}`, replacing `the contract tests send {word} {string}`) and expects JSON:API; `startServiceProcess` takes `livenessPath` (`/health/live` when absent).
  - `@fundusstack/platform-sdk`: the generated types name the new paths.

## 0.17.1

### Patch Changes

- 58e9556: The source files lie in the folders of 07 Code style § 7.2 (`modules/cookies/`, `modules/egress/`, `modules/exchange/`, `modules/streams/`, `modules/system/`; the shared HTTP, JSON:API, telemetry and validation code in `constants/`, `errors/`, `interfaces/`, `schemas/`, `services/`). The public API is unchanged.

## 0.17.0

### Minor Changes

- eaa9f25: A `ReadinessCheck` may return a result: `ok` passes and `err` fails with the error's `detail` as the output of `/health/ready`. A check that resolves without a result or rejects works as before.

## 0.16.2

### Patch Changes

- Updated dependencies [ee3ace6]
  - @fundusstack/core@0.9.0
  - @fundusstack/config@0.3.5

## 0.16.1

### Patch Changes

- Updated dependencies [4b1a73e]
  - @fundusstack/core@0.8.0
  - @fundusstack/config@0.3.4

## 0.16.0

### Minor Changes

- 424fd3a: The platform API follows more of policy 08 (`FUN-252` part A). Breaking for clients of the API:

  - The recovery codes of an authenticator app are returned in `meta.secret` as an array, no longer in
    `meta.recoveryCodes` (§ 8.10 (7)): `verifySignInMfa`, `verifyUserMfaFactor` and `regenerateUserMfaRecoveryCodes`.
  - The roles and permissions given directly to a user, team or service account are paged with `page[size]`,
    `page[after]` and `page[before]` (§ 8.9 (1)); the answers carry `links`. The members of a team and the assignees of
    a role or permission also accept `page[before]`.
  - Every timestamp the API accepts is UTC and ends in `Z` (§ 8.7 (2)); a time with an offset is `400`.

  Also: `getAuthorization`, `getPermission`, `getUserApplication` and `getCertificateAuthority` document and send their
  `ETag` (§ 8.9 (4)), the schema `Error` requires `detail` (§ 8.8 (2)), and the OpenAPI export fails on a list without
  the page parameters or a single resource without `ETag`.

  - `platform-sdk`: `serviceAccounts.roles` and `.permissions` read every page; `.rolesPage` and `.permissionsPage`
    read one. The generated types follow the API.
  - `server`: `ErrorObject.detail` is required.
  - `testing`: the fake platform accepts only a UTC `occurredAt` for an event, as the platform does.
  - `app-platform`: reads the recovery codes from `meta.secret` and every page of a holder's roles and permissions.

## 0.15.1

### Patch Changes

- Updated dependencies [0021684]
  - @fundusstack/core@0.7.0
  - @fundusstack/config@0.3.3

## 0.15.0

### Minor Changes

- 74bd8ed: Add `runInSpan(telemetry, input, work)`: runs work outside a request in a span of its own (policy § 10.7 (4)), such as a
  round of a background job, the handling of an event or a delivery. With `traceparent` the span continues that trace and
  links to it; a service that receives an event calls it with the event's `traceparent`. The work gets the span's
  `TraceContext` for its logs and the `traceparent` of its calls; a rejection or a failed `IResult` marks the span failed.

### Patch Changes

- Updated dependencies [70a6a04]
  - @fundusstack/core@0.6.0
  - @fundusstack/config@0.3.2

## 0.14.0

### Minor Changes

- cb00137: Only `service-gateway` writes the access log (policy § 10.4 (1)): one entry for every request it forwards, with the
  method, the path template of the OpenAPI document of the service that serves it instead of the path of the request
  (§ 10.6 (2)), the status, the duration and the tenant once it is known, and never `sub`, `act`, the client's address,
  the query or the user agent. A path that no document has a template for is logged with a template in which every part
  the client chose is a parameter (`/api/<slug>/{path}`, `/api/x-{name}/{path}`, `/_modules/{path}`, `/{path}`).

  Breaking: `@fundusstack/server` no longer exports `logAccess`, and `service-platform` writes no access log, so a
  proxied call is logged once and no ID of a path reaches the log. A service drops its `logAccess` middleware with this
  version.

## 0.13.0

### Minor Changes

- d932dd4: `AddressGuard.guardAgent(agent)` checks every connection of an agent made elsewhere, such as one that presents a client
  certificate, as `createAgent` does: IP literals before connecting, host names on the address dialled with the guard's
  lookup, which replaces one of the agent or the request (FUN-293).

## 0.12.0

### Minor Changes

- 564bb71: `createWayOutFetch` calls a URL that a tenant entered through the way out of `service-gateway`, with
  `WAY_OUT_AUDIENCE` and `WAY_OUT_HEADERS`. The address guard also refuses the cloud metadata services outside
  link-local (`fd20:ce::254`, `100.100.100.200`, `192.0.0.192`, `168.63.129.16`) and reads IPv4-translated addresses
  (`::ffff:0:a.b.c.d`) as IPv4. `readBearerToken` can read `Proxy-Authorization`.

## 0.11.0

### Minor Changes

- 61dba08: `RequestFields.url` takes its scheme from `X-Forwarded-Proto` (`http` or `https`) when the socket is a trusted proxy
  (`server.trustedProxies`), as the client address takes `X-Forwarded-For`: a proxy that ends the client's TLS, or that
  speaks TLS of its own to the service, knows the scheme the client used. The header of any other peer is ignored.

## 0.10.0

### Minor Changes

- c93043a: Breaking: every function that can fail returns an `IResult` instead of throwing (07 Code style § 7.10). Its error is
  the new `RequestError` (`code` of the registry, `detail`, `source`, `errors`, `headers`, `log`, `cause`);
  `toHttpError(error)` turns it into the `HTTPError` that a file route or a Nitro middleware of the service throws.

  - `readValidatedQuery`, `readValidatedPath`, `readValidatedHeaders`, `readValidatedRequestBody`, `readListPage`,
    `parseSort`, `parseInclude`, `decodeCursor`, `readRequestFields` and `readPlatformCaller` return an `IResult`.
  - `assertDocumentId` and `assertIfMatch` are `checkDocumentId` and `checkIfMatch` and return an `IResult`.
  - `createProductAuthenticationMiddleware` is `authenticateProductRequest(event, input)`,
    `createIdempotencyRouteMiddleware` is `runIdempotentRequest(event, next, input)` and `createResponseMiddleware` is
    `respondToOperation(event, next, input)`; each returns an `IResult`, which the route's own middleware throws with
    `toHttpError`. Their input types are `ProductAuthenticationInput`, `IdempotentRequestInput` and
    `OperationResponseInput`.
  - `handOverErrors` is `createErrorMiddleware({ applicationOf })`: it answers every error of the routes with the
    response of `createErrorHandler`, so `logAccess` and the request metrics, which come before it, no longer catch.
  - `BodyValidationError` returns a `RequestError`. `IdempotencyStore.claim` returns an `IResult`.
  - `createValkeyIdempotencyStore`, `createAddressGuard` and `createProtectedAddressGuard` return an `IResult` with
    `invalid_config` for an invalid input; `AddressGuard.assertHostAllowed` is `checkHostAllowed`, and
    `ProtectedAddressGuard.current` returns an `IResult`.
  - `limitIdleTime` clamps `idleTimeoutMs` to 1 to 2³¹ − 1 instead of throwing a `RangeError`.

  The error handler still answers a thrown `Error` with a registry code, `status` and `details`, the deprecated
  `FundusError` of `core`, until every service returns `IResult`.

### Patch Changes

- Updated dependencies [cb1fdad]
  - @fundusstack/core@0.5.0
  - @fundusstack/config@0.3.1

## 0.9.1

### Patch Changes

- Updated dependencies [b55722d]
- Updated dependencies [f970adb]
  - @fundusstack/config@0.3.0
  - @fundusstack/core@0.4.0

## 0.9.0

### Minor Changes

- e1b9ff6: Add what the gateway and the authorisation server share: `sessionCookieNames`, `isOriginOfHost`, and for the cache of
  exchanged credentials `exchangeKeysOf`, `hashOfCredential`, `EXCHANGE_CACHE_MS` and `EXCHANGE_REVOCATION_MS`.

## 0.8.0

### Minor Changes

- f1aff68: **Breaking:** log entries follow policy 10 Observability: fixed messages, the required fields and no error text.

  - `createLogger` requires `service: { name, version }`, writes them as `service.name` and `service.version` (the
    field `service` is gone) and writes every level to stdout. A caught error goes into the field `error`; of it only
    `name`, `code`, the stack trace without the message and the same of its causes are written.
  - `@fundusstack/server`: request log entries carry `spanId` and, once the caller is known, `sub`, `tenantId` and `act`
    (`RequestFields.identifyCaller`; `createProductAuthenticationMiddleware` calls it). A server error is logged once, as
    `request failed`; a refused JWT is not logged. `handOverErrors` marks every error handled, so h3 no longer prints
    unexpected errors with their message. `PlatformJwtVerification` of status `unavailable` carries the caught error in
    `cause` instead of `reason`.
  - `@fundusstack/events-server`: `startPollingWorker` takes `name` instead of `failureMessage` and logs
    `background round failed` with the field `worker`. The failure of an outbox message's last attempt is an `error`
    (`OutboxHandling.maxAttempts`).
  - Operators: `msg` values changed (`start step done` and `start step failed; retrying` with the field `step`), error
    texts (`reason`, `cause`) are now the field `error`, refused client assertions, refused JWTs and accepted invitations
    are not logged, and a dead internal webhook delivery is an `error`.

- bef1074: **Breaking:** the packages move from `@funduslabs` on GitHub Packages to
  `@fundusstack` on npm (`https://registry.npmjs.org/`). The code is the same;
  only the scope and the registry change. Releases of the old names stop, and
  the old names are deprecated.

  Migrate a consumer once:

  1. Replace the scope in every `package.json`, import, filter and script, for
     example with
     `git grep -lz '@funduslabs' | xargs -0 perl -pi -e 's/\@funduslabs\b/\@fundusstack/g'`.
  2. Point the scope at npm instead of GitHub Packages. The packages are
     restricted, so reading them needs a token of the npm organisation
     `fundusstack`. In `.npmrc`:

     ```ini
     @fundusstack:registry=https://registry.npmjs.org/
     //registry.npmjs.org/:_authToken=${NODE_AUTH_TOKEN}
     ```

     In CI, set `NODE_AUTH_TOKEN` to a read-only npm token for `@fundusstack`
     (`actions/setup-node` with `registry-url: https://registry.npmjs.org`).
     Locally, run `npm login` as a member of the organisation.

  3. Run `pnpm install` to rewrite the lockfile.

- 85893e3: **Breaking:** `createJsonResponse`, `createRequestFields`, `createValidationError`, `parsePageParameters`
  and `rejectUndeclared` and the types `JsonResponseInput` and `ValidationErrorInput` are no longer
  exported. Only the package itself used them; `readListPage`, `parseInclude`, `parseSort` and the error
  handler still do their work.

### Patch Changes

- 1dcf6ff: Every export declares its type, so the package compiles with
  `isolatedDeclarations`. The types of the exports do not change.
- 08d1fc5: The tests moved from `src/` to `test/` and import the package only by its name. The published code is
  unchanged.
- fcb6c67: The tests mock the OTLP collector with MSW and call every export.
- Updated dependencies [a3ce32a]
- Updated dependencies [1dcf6ff]
- Updated dependencies [f1aff68]
- Updated dependencies [e1d70d0]
- Updated dependencies [bef1074]
- Updated dependencies [1ae137e]
- Updated dependencies [849f115]
  - @fundusstack/core@0.3.0
  - @fundusstack/config@0.2.0

## 0.7.1

### Patch Changes

- c6b048d: **Breaking:** every resource id is a UUIDv7 instead of a prefixed id such as
  `usr_…` (§ 8.7 (1)). Products and permissions keep their declared names.

  - `core`: `createUuidV7()` and `isUuid()` replace `createId()` and `idPrefix()`.
  - `service-platform`: ids are `format: uuid`, the columns are `uuid`. The ids
    of an existing installation are not converted: the migration fails on a
    database that holds them, so create the database anew.
  - `service-platform`: `platform.token.revoked` names the `principalType` of an
    API or personal access token.
  - `events-server`: `outboxTableSql` creates `tenant_id` and `id` as `uuid`, and
    the dispatcher expects these types. Change the columns of an existing outbox
    table, and write its tenant policy as
    `tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid`.
  - `platform-sdk`: resource ids and tenant ids have to be UUIDs.

- Updated dependencies [1681358]
- Updated dependencies [edb8908]
- Updated dependencies [c6b048d]
  - @funduslabs/core@0.2.0
  - @funduslabs/config@0.1.2

## 0.7.0

### Minor Changes

- 5128b5d: **Breaking:** every JWT that authenticates a call to a service is now an RFC 9068 access token.

  - The header `typ` is `at+jwt`, the claim `client_id` is required and the claim `principalType` is gone. The verifier of `@funduslabs/server` refuses the old shape, so products upgrade together with the platform.
  - A product credential is valid 60 seconds instead of 300.
  - `PlatformCaller` is `{ sub, tenantId, act?, clientId }`. `principal`, `actingClientId`, `token`, `tokenId` and `issuedAt` are gone; a product that still forwards the JWT reads it from the `Authorization` header.
  - The application of an OAuth access token is `client_id` and no longer `act`.
  - `PlatformIssuers.operatorIssuer` lets a verifier accept the JWT of an operator, which has no `tenantId`.

## 0.6.0

### Minor Changes

- 29e4a1d: There is no tenancy mode any more: one tenant or many is data. Every tenant stores its full address (`tenancy_tenant.host`, unique, `host` or `host:port`), and the tenant of a request is the one whose address is the `Host` header. The setting `platform.tenancy.mode` and `platform.baseUrl` are gone; `platform.operatorAddress` is the domain of its own where operators sign in and manage tenants, and `404` everywhere while it or `platform.operators` is not set; `platform.baseDomain` only completes the first part an operator enters (`POST /tenants` takes an optional `host`). The issuer of a tenant is `https://<tenant-host>/`. The migration gives existing tenants the placeholder address `<slug>.invalid`; set their real address in the database before they are served again. The server variable `baseHost` of the OpenAPI document is now `operatorHost`. The Helm chart and the Compose setup drop the mode and `baseUrl`: the chart takes `ingress.hosts` and `config.platform.operatorAddress`.

  Breaking in `@funduslabs/server`: `PlatformIssuers` is now `{ issuerOf(tenantId) }` instead of `{ mode, baseUrl }`, `PlatformJwtVerifierInput.platformUrl` is required, and the verifier accepts a token only when its `iss` is the issuer of the tenant that `tenantId` names.

  Known gaps: `@funduslabs/platform-sdk` still sends a tenant's API calls only to an issuer on the host of `platformUrl` or one subdomain below it, so a tenant at an unrelated address needs a follow-up in the SDK. The `iss` of a tenant is built with the scheme the request arrived with, as it was in `multi` mode.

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
