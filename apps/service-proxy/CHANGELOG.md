# @fundusstack/service-gateway

## 0.92.1

### Patch Changes

- Updated dependencies [7f46fc4]
  - @fundusstack/platform-sdk@0.92.1
  - @fundusstack/server-sdk@0.92.1

## 0.92.0

### Minor Changes

- 62aaa0e: A service of the installation can register the address of a server outside the installation without a certificate authority, for a server with a certificate of a public one, and it can block an address (`isBlocked` of `address-certificate-authorities`). The proxy then refuses every call of the organisation to it with the new error `outbound_address_blocked`. The addresses of a product that the organisation disabled count as blocked until it is enabled again.

### Patch Changes

- e29dcc3: The proxy gives each address of a customer's or public server 2 seconds instead of 250 milliseconds to accept a connection before it tries the next one. A single lost packet or a slow route no longer fails a call through the way out, to a customer service, to a proxy route or for a module file with `bad_gateway`.
- Updated dependencies [62aaa0e]
  - @fundusstack/platform-sdk@0.92.0
  - @fundusstack/server-sdk@0.92.0

## 0.91.0

### Patch Changes

- Updated dependencies [af4ad71]
  - @fundusstack/platform-sdk@0.91.0
  - @fundusstack/server-sdk@0.91.0

## 0.90.0

### Patch Changes

- Updated dependencies [90fbf23]
  - @fundusstack/platform-sdk@0.90.0
  - @fundusstack/server-sdk@0.90.0

## 0.89.0

### Patch Changes

- Updated dependencies [a0fc578]
  - @fundusstack/platform-sdk@0.89.0
  - @fundusstack/server-sdk@0.89.0

## 0.88.1

### Patch Changes

- Updated dependencies [3212551]
  - @fundusstack/server-sdk@0.88.1
  - @fundusstack/platform-sdk@0.88.1

## 0.88.0

### Patch Changes

- Updated dependencies [fbfe1a7]
  - @fundusstack/platform-sdk@0.88.0
  - @fundusstack/server-sdk@0.88.0

## 0.87.0

### Patch Changes

- Updated dependencies [f19edfd]
  - @fundusstack/platform-sdk@0.87.0
  - @fundusstack/server-sdk@0.87.0

## 0.86.0

### Patch Changes

- Updated dependencies [39fb2c2]
- Updated dependencies [39fb2c2]
- Updated dependencies [39fb2c2]
  - @fundusstack/server-sdk@0.86.0
  - @fundusstack/platform-sdk@0.86.0

## 0.85.0

### Patch Changes

- @fundusstack/server-sdk@0.85.0
  - @fundusstack/platform-sdk@0.85.0

## 0.84.0

### Minor Changes

- Everything in the repository now has one version: every package, image and chart.

## 0.82.1

No changes in this release.

## 0.82.0

### Patch Changes

- 9919f4f: A service may refuse a large body and close the connection while the gateway still sends the rest, such as with `413`. Its
  answer now always reaches the client. Under load it was lost now and then, and the client got `502` `bad_gateway`. The same holds
  for servers that are called through the way out.
- Updated dependencies [54b0eff]
  - @fundusstack/core@0.21.0
  - @fundusstack/config@0.4.14
  - @fundusstack/manifest@0.12.2
  - @fundusstack/mtls@0.6.10
  - @fundusstack/server@0.32.2

## 0.81.0

### Patch Changes

- Updated dependencies [d94c2ce]
  - @fundusstack/core@0.20.0
  - @fundusstack/config@0.4.13
  - @fundusstack/manifest@0.12.1
  - @fundusstack/mtls@0.6.9
  - @fundusstack/server@0.32.1

## 0.80.2

### Patch Changes

- efda84c: The gateway no longer reuses a connection to a service that may not have read the whole request body, such as after a `413`.
  The next request on it, which may be somebody else's, waited for seconds and failed with `502`. The gateway also discards the
  rest of such a body from the client, whose connection had the same fault.
- Updated dependencies [216669a]
  - @fundusstack/server@0.32.0

## 0.80.1

### Patch Changes

- 10e0137: Callers without an account can no longer get around the limits of the gateway. An IPv6 client counts by its /64 network, at
  every address. What the gateway refuses at the address of a service (`platform.serviceAddresses`) counts too, in a counter of
  its own with the same limit (`perClient`), and is `429` beyond it; it takes nothing from the served requests. A service at such an
  address gets only the headers of a fixed list: `Accept`, `Accept-Language`, `Content-Type`, `Origin`,
  `Access-Control-Request-Method`, `Access-Control-Request-Headers`, `If-Match`, `If-None-Match` and `Idempotency-Key`, besides
  the trace context and the `X-Forwarded-*` of the gateway.
- Updated dependencies [5f1fa7f]
  - @fundusstack/server@0.31.0

## 0.80.0

### Minor Changes

- d505be1: At the address of an ended demo people read, in English or German, that it has ended, until when its data is kept and where to
  ask. It needs a `service-platform` that sends `endedDemo`; with an older one, and for every other suspended tenant, the page
  stays as it is.
- 9b13c20: At the address of a service (`platform.serviceAddresses`) the gateway forwards only the operations that are `public` in the
  service's OpenAPI document and whose own `servers`, or those of their path, name `https://{serviceAddress}`, and `OPTIONS` on
  their paths, without any credential; everything else is `404`. New settings: `durations.serviceDocumentRefresh` (`1m`) and
  `durations.serviceDocumentMaxAge` (`15m`), after which a document that cannot be read no longer counts. The lookup of an
  address no longer carries the headers of the client.

### Patch Changes

- Updated dependencies [0c47665]
- Updated dependencies [201361d]
- Updated dependencies [ea9efee]
  - @fundusstack/core@0.19.0
  - @fundusstack/manifest@0.12.0
  - @fundusstack/config@0.4.12
  - @fundusstack/mtls@0.6.8
  - @fundusstack/server@0.30.2

## 0.79.1

### Patch Changes

- a7f9d8b: A request with an absolute target is always taken for the host of the target, also when its `Host` header names another one.
  Before, such a request could make the gateway take one address for another for up to `durations.tenantCache`.

## 0.79.0

No changes in this release.

## 0.78.0

No changes in this release.

## 0.77.0

No changes in this release.

## 0.76.0

No changes in this release.

## 0.75.0

No changes in this release.

## 0.74.2

### Patch Changes

- Updated dependencies [100783f]
  - @fundusstack/core@0.18.0
  - @fundusstack/config@0.4.11
  - @fundusstack/manifest@0.11.2
  - @fundusstack/mtls@0.6.7
  - @fundusstack/server@0.30.1

## 0.74.1

No changes in this release.

## 0.74.0

No changes in this release.

## 0.73.0

### Minor Changes

- 7330803: The way out and the module proxy check the certificate of a server against the certificate authority a service registered for its origin (scheme, host and port) in the organization, instead of the public authorities (FUN-350). Certificate and host name are always checked, the client certificate of the organization is presented and the address guard applies as before; a call that names a customer service keeps the authority of that registration. The gateway caches the lookup in Valkey for a minute, and a change counts from the next call on. While `service-platform` does not answer the lookup, a call to an `https:` address is `502`.

### Patch Changes

- Updated dependencies [a8ed801]
  - @fundusstack/server@0.30.0

## 0.72.1

No changes in this release.

## 0.72.0

No changes in this release.

## 0.71.1

No changes in this release.

## 0.71.0

### Patch Changes

- Updated dependencies [6fe8b99]
- Updated dependencies [eeda938]
  - @fundusstack/core@0.17.0
  - @fundusstack/server@0.29.1
  - @fundusstack/config@0.4.10
  - @fundusstack/manifest@0.11.1
  - @fundusstack/mtls@0.6.6

## 0.70.0

### Patch Changes

- Updated dependencies [c1f727c]
- Updated dependencies [f36aa37]
- Updated dependencies [dd13c6c]
  - @fundusstack/core@0.16.0
  - @fundusstack/manifest@0.11.0
  - @fundusstack/server@0.29.0
  - @fundusstack/config@0.4.9
  - @fundusstack/mtls@0.6.5

## 0.69.0

### Patch Changes

- Updated dependencies [3793c26]
- Updated dependencies [454d7eb]
  - @fundusstack/core@0.15.0
  - @fundusstack/server@0.28.0
  - @fundusstack/config@0.4.8
  - @fundusstack/manifest@0.10.6
  - @fundusstack/mtls@0.6.4

## 0.68.0

### Patch Changes

- Updated dependencies [f7db930]
  - @fundusstack/core@0.14.0
  - @fundusstack/config@0.4.7
  - @fundusstack/manifest@0.10.5
  - @fundusstack/mtls@0.6.3
  - @fundusstack/server@0.27.3

## 0.67.1

### Patch Changes

- ef781a5: The images upgrade their Alpine packages, so they ship security fixes such as busybox 1.38.0-r12 (CVE-2026-124747) before a new node image does.

## 0.67.0

### Minor Changes

- 286658d: On the operator address the gateway forwards `/api/<slug>/…` to a service of the operators (`platform.operatorServices` of the platform): it exchanges the operator's session, and nothing else, for the operator's JWT with `aud` the slug, asks the platform to admit the call and forwards it to the address the admission names. A slug the platform does not list, a customer service and a gateway route stay `404` there.

## 0.66.0

No changes in this release.

## 0.65.0

### Patch Changes

- Updated dependencies [a728840]
  - @fundusstack/core@0.13.0
  - @fundusstack/config@0.4.6
  - @fundusstack/manifest@0.10.4
  - @fundusstack/mtls@0.6.2
  - @fundusstack/server@0.27.2

## 0.64.1

No changes in this release.

## 0.64.0

No changes in this release.

## 0.63.0

No changes in this release.

## 0.62.0

No changes in this release.

## 0.61.0

No changes in this release.

## 0.60.1

### Patch Changes

- Updated dependencies [9e3c5cb]
  - @fundusstack/core@0.12.0
  - @fundusstack/config@0.4.5
  - @fundusstack/manifest@0.10.3
  - @fundusstack/mtls@0.6.1
  - @fundusstack/server@0.27.1

## 0.60.0

No changes in this release.

## 0.59.1

### Patch Changes

- ca9686a: From `@fundusstack/mtls`: a call of the platform through the way out (for example the manifest of a customer service) is sent once more when the gateway closed its kept-alive connection at the same moment, instead of failing with "The way out cannot be reached.". From `@fundusstack/server`: request metrics carry `server_port`, so the gateway's way out is counted apart from its public port.
- Updated dependencies [ca9686a]
- Updated dependencies [24975f3]
  - @fundusstack/mtls@0.6.0
  - @fundusstack/server@0.27.0

## 0.59.0

### Minor Changes

- 3eec843: The module proxy serves a customer module for its checks at `/_modules/_check/<slug>/<path>`, also while it is switched off, so that the administration can load and check it before switching it on. Only a user who holds `platform.manage_modules` gets it (`403` for anyone else; `service-platform` answers the new lookup `X-Fundus-Lookup: module-checks`). These files are fetched every time, never cached, and answered with `Cache-Control: no-store`.

## 0.58.0

No changes in this release.

## 0.57.1

No changes in this release.

## 0.57.0

No changes in this release.

## 0.56.0

No changes in this release.

## 0.55.0

### Patch Changes

- Updated dependencies [1d11e96]
  - @fundusstack/core@0.11.0
  - @fundusstack/config@0.4.4
  - @fundusstack/manifest@0.10.2
  - @fundusstack/mtls@0.5.2
  - @fundusstack/server@0.26.1

## 0.54.0

### Patch Changes

- Updated dependencies [5e89208]
  - @fundusstack/server@0.26.0

## 0.53.0

No changes in this release.

## 0.52.2

No changes in this release.

## 0.52.1

No changes in this release.

## 0.52.0

No changes in this release.

## 0.51.0

No changes in this release.

## 0.50.0

### Minor Changes

- 15d9dbe: `service-gateway` limits every request it forwards, the operations of the platform included: per tenant and per
  credential for a caller whose session or token it exchanged, per client address for every other request (the sign-in
  and the token endpoint among them). It counts in Valkey (`valkey.url`), so its replicas count together, and sends
  `RateLimit` and `RateLimit-Policy` on every limited answer, not only on `429`. New settings of the `gateway` section:
  `rateLimits.perTenant` (6000), `rateLimits.perCredential` (600), `rateLimits.perClient` (600),
  `rateLimits.services.<slug>` and `durations.rateLimitWindow` (`1m`).

## 0.49.0

### Minor Changes

- beaeb1f: The way out trusts the certificate authority of a registered customer service. A call that names a customer service of
  the caller's tenant (`customerService` of `createWayOutFetch`, header `X-Fundus-Customer-Service`) is checked against
  the authority of that service's registration, which `service-platform` returns with the `way-out` lookup, and must stay
  on its registered origin (`400` `invalid_request`); a slug the tenant does not have answers `404` `not_found`.

### Patch Changes

- Updated dependencies [beaeb1f]
  - @fundusstack/server@0.25.0

## 0.48.4

No changes in this release.

## 0.48.3

No changes in this release.

## 0.48.2

No changes in this release.

## 0.48.1

No changes in this release.

## 0.48.0

No changes in this release.

## 0.47.11

No changes in this release.

## 0.47.10

No changes in this release.

## 0.47.9

No changes in this release.

## 0.47.8

### Patch Changes

- d4bc48f: Document every parameter and return value of the exported functions and every property of the interfaces in
  JSDoc. No change to the code.
- 6cd1b38: Split the long and complex functions of forwarding, credential exchange, admission, the tenant transport, the address book and the access log, and replace the type assertions with zod schemas, type guards and a typed request context. No change to behaviour.

## 0.47.7

No changes in this release.

## 0.47.6

No changes in this release.

## 0.47.5

### Patch Changes

- Bundles the new versions of `@fundusstack/server`.
- Updated dependencies [ec38953]
  - @fundusstack/server@0.24.2

## 0.47.4

### Patch Changes

- Bundles the new versions of `@fundusstack/manifest`.
- Updated dependencies [366098e]
  - @fundusstack/manifest@0.10.1

## 0.47.3

No changes in this release.

## 0.47.2

### Patch Changes

- Bundles the new versions of `@fundusstack/server`.
- Updated dependencies [5cc7a13]
  - @fundusstack/server@0.24.1

## 0.47.1

### Patch Changes

- Bundles the new versions of `@fundusstack/config`, `@fundusstack/core`.
- Updated dependencies [149fd9d]
  - @fundusstack/config@0.4.3
  - @fundusstack/core@0.10.4

## 0.47.0

### Minor Changes

- 74a19c4: Request spans and `http.server.request.duration` record the route as `http.route`, the path template of the OpenAPI document (`/api/platform/v1/webhook-subscriptions/{id}`), never the path with its ids (policy § 10.4 (1), § 10.8 (2)). Breaking: the attribute `fundus.operation_id`, on the Prometheus endpoint the label `fundus_operation_id`, is removed. Dashboards and alerts that select on `fundus_operation_id` select on `http_route` instead. The span is still named after the `operationId`.

### Patch Changes

- Updated dependencies [74a19c4]
  - @fundusstack/server@0.24.0

## 0.46.0

### Minor Changes

- 8faffda: Every service exposes its metrics, or does not start (policy § 10.2 (1)). Breaking: a Prometheus port that cannot be opened, for example because it is taken, now ends the process with exit code 1 after the error entry `prometheus endpoint cannot listen`; before, the service kept running without metrics.

  - `@fundusstack/server`: `createTelemetry` always opens the Prometheus endpoint. `config.prometheus` of `ICreateTelemetryArgs` is required (`telemetryConfigSchema` always fills it in, by default `0.0.0.0:9464`), and `ITelemetry.prometheusUrl` is a `Promise<string>`, never `undefined`. Tests that create telemetry pass `prometheus: { port: 0, host: "127.0.0.1" }`.
  - `telemetry.prometheus` keeps only `port` and `host`. Give every service on one host or network namespace a port of its own.

### Patch Changes

- Updated dependencies [8faffda]
  - @fundusstack/server@0.23.0

## 0.45.6

No changes in this release.

## 0.45.5

No changes in this release.

## 0.45.4

No changes in this release.

## 0.45.3

No changes in this release.

## 0.45.2

### Patch Changes

- Updated dependencies [18a9249]
- Updated dependencies [6a740dd]
- Updated dependencies [d1d5798]
  - @fundusstack/config@0.4.2
  - @fundusstack/core@0.10.3
  - @fundusstack/mtls@0.5.1

## 0.45.1

### Patch Changes

- 65c3902: Types of validated data come from their schema (07 Code style § 7.7 (2)): the addresses and the caller of the way out are `z.infer` of their schemas. The types keep their shape.
- Updated dependencies [5632db4]
  - @fundusstack/core@0.10.2

## 0.45.0

No changes in this release.

## 0.44.5

No changes in this release.

## 0.44.4

No changes in this release.

## 0.44.3

No changes in this release.

## 0.44.2

### Patch Changes

- Bundles the new versions of `@fundusstack/core`.
- Updated dependencies [b3be855]
  - @fundusstack/core@0.10.1

## 0.44.1

No changes in this release.

## 0.44.0

### Minor Changes

- 756b80e: Every line a service writes is a JSON log entry, and every service exposes its metrics (policy § 10.2).

  - The Prometheus endpoint is on by default, on port `9464` of every address (`telemetry.prometheus`; `host` was `127.0.0.1`, and the endpoint was off until configured). Never publish that port with the API; limit who reaches it to Prometheus. The local `fundus.config.yaml` of `service-gateway` uses `127.0.0.1:9465`.
  - New `logProcessErrors({ nitroApp, logger })` of `@fundusstack/server`: logs an unhandled rejection or uncaught exception at `error` with only the error's name, code and stack trace, and stops h3 from printing an error before the error handler logs it. Both services call it in their plugin and replace Nitro's own handlers, which printed the whole error, in `nitro.config.ts` (see the README of `@fundusstack/server`).
  - The HTTP server srvx runs `silent`: no start and stop lines, which were no JSON and ran into the `service stopping` entry.

### Patch Changes

- Updated dependencies [5894452]
- Updated dependencies [756b80e]
  - @fundusstack/server@0.22.0

## 0.43.0

### Minor Changes

- 832ff83: Breaking configuration of `service-gateway`: `wayOut.blockPrivateNetworks` is `wayOut.shouldBlockPrivateNetworks`, in `gateway.config.yaml` and in the Helm values of the chart (07 Code style § 7.6 (3): booleans of our own configuration start with `is`, `has`, `can` or `should`). Rename the key when upgrading. The code follows § 7.6 and § 7.7: interfaces are `I<Name>`, arguments `I<Function>Args`, booleans start with `is`, `has` or `should`.

## 0.42.1

No changes in this release.

## 0.42.0

### Minor Changes

- 5f2ea7a: The trace id is the only correlation id (policy § 10.7 (5)). Breaking: no service of the stack reads or returns `X-Request-Id` anymore, and no log entry carries `requestId`.

  - `@fundusstack/server`: `RequestFields.requestId` is removed; the request logger carries `traceId` and `spanId`. `createRequestFieldsMiddleware` and `createErrorHandler` return only `traceresponse`. Quote its trace id instead of the request id.
  - `@fundusstack/module-sdk`: `createPlatformFetch` sends only `traceparent`; its option `requestId` is removed.
  - `service-gateway` and `service-platform` neither set `x-request-id` on a forwarded request nor hold it back on the way out; a client's `X-Request-Id` passes like any other header.
  - `@fundusstack/testing`: `proxyToProduct` no longer sends `x-request-id`.

### Patch Changes

- Updated dependencies [5f2ea7a]
  - @fundusstack/server@0.21.0

## 0.41.6

### Patch Changes

- bd45f3d: The gateway closes a kept-alive connection to a service after 1 s unused, so a request it sends is no longer refused with `502` (`ECONNRESET`) when the service closes the connection at the same moment. Over `gateway.tls` this comes from `@fundusstack/mtls`; without it the gateway now uses agents of its own with the same limit instead of the global agents of Node.js.
- 7c2402b: Breaking for `@fundusstack/server`: names and types follow 07 Code style § 7.6 and § 7.7. Every exported interface and type is named `I<Name>` (`IServerApplication`, `IJsonApiResource`, `IOperationResult`, …); the arguments of a function are `I<Function>Args` (`ListPageInput` → `IReadListPageArgs`, `TelemetryInput` → `ICreateTelemetryArgs`, …), and shared ones have names of their own (`ErrorHandlerInput` → `IErrorHandlerSettings`, `ClientAddressInput` → `IProxiedRequest`, `ListParameterInput` → `IListParameter`); function types are interfaces with a call signature. Booleans: `ServerSettings.validateResponses` → `shouldValidateResponses`, `IdempotencyRecord.withheld` → `isWithheld` (records stored before the upgrade lose the flag; they expire within a day), `allowLoopback` → `isLoopbackAllowed`, the way-out option `refusePrivateNetworks` → `shouldRefusePrivateNetworks`. Constants are in UPPER_SNAKE_CASE. `describeOperation` sets a new request state instead of changing it. The other packages and both services follow the renames.
- Updated dependencies [bd45f3d]
- Updated dependencies [7c2402b]
  - @fundusstack/mtls@0.5.0
  - @fundusstack/server@0.20.0

## 0.41.5

### Patch Changes

- 831a727: `http.trustedProxies` accepts networks in CIDR notation (`10.0.0.0/8`) next to single addresses. The Helm chart already passes the cluster's networks there; until now only an exact address matched, so the client address and scheme behind the gateway were those of the gateway's pod.
- Updated dependencies [831a727]
  - @fundusstack/server@0.19.1

## 0.41.4

No changes in this release.

## 0.41.3

### Patch Changes

- Updated dependencies [1926442]
  - @fundusstack/manifest@0.10.0

## 0.41.2

No changes in this release.

## 0.41.1

### Patch Changes

- 065db6b: Breaking for `@fundusstack/mtls`: `IMtlsServerOptions` is `IMtlsServerSettings` (07 Code style § 7.6 (1): no `…Options` name). Its properties keep the names of the Node.js TLS options.
- Updated dependencies [065db6b]
  - @fundusstack/mtls@0.4.0

## 0.41.0

### Minor Changes

- 93b8be9: Breaking: the way out of the gateway is required (policy § 9.5 (6), FUN-191). An installation without it no longer starts: `service-gateway` needs `gateway.wayOut` and `service-platform` needs `platform.wayOut.url`. The Helm charts and Compose already configure both; a hand-written `fundus.config.yaml` must add them.

  - `service-platform` connects to no URL a tenant entered. Webhook deliveries to tenant subscriptions always leave through the way out; only internal subscribers, which the operator configured, are posted directly. A subscription refuses only loopback, link-local and metadata IP addresses; a private address is the gateway's to allow or block (`gateway.wayOut.blockPrivateNetworks`).
  - The `jwks_uri` of a client is fetched through the way out too. Anyone may register a client, so the way out refuses all private networks for it unless the new `platform.oauth.jwksUri.allowPrivateNetworks` is `true`; registration refuses such IP literals the same way.
  - `platform.webhooks.allowedPrivateAddresses` and `platform.oauth.jwksUri.allowedPrivateAddresses` are gone; a configuration that still sets them stops the start with a message.
  - The way out takes `x-fundus-private-networks: refuse`, which refuses all private networks for that call and presents no client certificate of the tenant.

### Patch Changes

- Updated dependencies [e23b77d]
  - @fundusstack/server@0.19.0

## 0.40.1

### Patch Changes

- af86488: Use the renamed types of `@fundusstack/core` (`IEventEnvelope`, `IActor`, `ILogger` and the others of 07 Code style § 7.6). No change in behaviour.
- Updated dependencies [af86488]
- Updated dependencies [af86488]
  - @fundusstack/server@0.18.3
  - @fundusstack/core@0.10.0
  - @fundusstack/config@0.4.1
  - @fundusstack/manifest@0.9.3
  - @fundusstack/mtls@0.3.8

## 0.40.0

No changes in this release.

## 0.39.0

### Patch Changes

- Updated dependencies [247031e]
  - @fundusstack/config@0.4.0
  - @fundusstack/mtls@0.3.7
  - @fundusstack/server@0.18.2

## 0.38.1

### Patch Changes

- e12ea96: Module-level values follow 07 Code style § 7.12: arrays and objects of literals are `as const`, sets of names are arrays, Drizzle column maps and SQL fragments are functions, and objects are created where they are used. `service-gateway` has no application context any more: its configuration, transports, way-out guard, address book, caches and platform operations come from memoized `use<Name>` functions, created at start as before.
- Updated dependencies [a2320e8]
- Updated dependencies [f2f7f17]
  - @fundusstack/config@0.3.7
  - @fundusstack/mtls@0.3.6
  - @fundusstack/core@0.9.1
  - @fundusstack/manifest@0.9.2
  - @fundusstack/server@0.18.1

## 0.38.0

No changes in this release.

## 0.37.3

No changes in this release.

## 0.37.2

No changes in this release.

## 0.37.1

No changes in this release.

## 0.37.0

### Minor Changes

- 2147adf: Health and version follow policy 08 § 8.2 (3) and § 8.3 (1) (FUN-250). Breaking:

  - `@fundusstack/server`: `handleLiveness`, `handleReadiness` and `handleVersion` answer JSON:API (`application/vnd.api+json`) with the `ETag` of their resource: `health-checks` `live` and `ready` (`status`, `checks`) and `versions` named by the build (`name`, `version`, `apiVersions`). A failing readiness check is `503` with one error `unavailable` per failing check and every check in `meta.checks`. Serve them at `/api/<slug>/v<N>/health/live`, `…/health/ready` and `…/version`.
  - `@fundusstack/service-platform`: `GET /health/live`, `GET /health/ready` and `GET /version` moved to `/api/platform/v1/health/live`, `/api/platform/v1/health/ready` and `/api/platform/v1/version`; the image's health check and the chart's probes follow.
  - `@fundusstack/service-gateway`: checks the readiness of `service-platform` at its new path; its own `/health/*` and `/version` answer JSON:API.
  - `@fundusstack/testing`: the contract feature `system` calls `getLiveness`, `getReadiness` and `getVersion` by `operationId` (step `the contract tests call {string}`, replacing `the contract tests send {word} {string}`) and expects JSON:API; `startServiceProcess` takes `livenessPath` (`/health/live` when absent).
  - `@fundusstack/platform-sdk`: the generated types name the new paths.

### Patch Changes

- Updated dependencies [2147adf]
- Updated dependencies [a6ef331]
  - @fundusstack/server@0.18.0
  - @fundusstack/manifest@0.9.1

## 0.36.6

### Patch Changes

- Bundles the new versions of `@fundusstack/server`.
- Updated dependencies [58e9556]
  - @fundusstack/server@0.17.1

## 0.36.5

### Patch Changes

- Updated dependencies [24bcf6f]
- Updated dependencies [eaa9f25]
  - @fundusstack/mtls@0.3.5
  - @fundusstack/server@0.17.0

## 0.36.4

No changes in this release.

## 0.36.3

No changes in this release.

## 0.36.2

### Patch Changes

- Bundles the new versions of `@fundusstack/config`.
- Updated dependencies [f4a0439]
  - @fundusstack/config@0.3.6

## 0.36.1

No changes in this release.

## 0.36.0

### Patch Changes

- Updated dependencies [ee3ace6]
- Updated dependencies [ee3ace6]
  - @fundusstack/core@0.9.0
  - @fundusstack/manifest@0.9.0
  - @fundusstack/config@0.3.5
  - @fundusstack/mtls@0.3.4
  - @fundusstack/server@0.16.2

## 0.35.0

No changes in this release.

## 0.34.0

### Minor Changes

- a9c0a09: The gateway forwards `/api/<slug>/v1/proxy/<target>/…` to the target of a gateway route (FUN-213):

  - over mutual TLS with the tenant's client certificate, behind the address guard of the way out;
  - with a JWT whose `aud` is `<slug>/<target>`, and no cookie or other credential;
  - streamed in both directions, with `Set-Cookie` of the target dropped.

  A route that does not exist or is off is `404`. A target that cannot be reached is `502` with `X-Fundus-<Slug>-Error: <slug>_unreachable`.

## 0.33.0

No changes in this release.

## 0.32.0

### Minor Changes

- 8bbe0bd: `app-platform` serves the host page over mutual TLS with the internal authority (`FUN-157`, part D).
  `@fundusstack/static-server` replaces Caddy in its image, with the same rules for the files: only HTTPS when TLS files
  are configured, `403` without a client certificate of the internal
  authority but the health checks, and renewed files read without a restart. The image reads the section `appPlatform`
  of `fundus.config.yaml`; its chart issues a certificate of the internal authority and probes over HTTPS. With `tls`,
  `service-gateway` requires an `https:` `appPlatformUrl` and reaches `app-platform` over its internal mutual TLS, so no
  connection of the gateway is plaintext. Compose issues a certificate for `app-platform` too
  (`./generate-certificates.sh`).

## 0.31.0

### Minor Changes

- fca06f6: `service-gateway` serves the host page (`FUN-157`, part B): with the new `appPlatformUrl`, every `GET` and `HEAD` at a
  tenant's address outside the API, the module files and the services' own paths goes to the image of `app-platform`.
  The gateway sets the Content Security Policy with a fresh style nonce, `no-store` and the security headers of the
  page, and the browser cookie for the sign-in API. A user with an active local module gets its address, with its
  WebSocket, in the policy; no other user of the tenant does. Without `appPlatformUrl` the host page still comes from
  `service-platform`.
- 15562cb: `service-gateway` serves the files of modules (`FUN-157`, part A): `/_modules/<slug>/<path>` comes from the module's
  server, for the user session of the tenant of the host, for every module of the tenant's module list, customer modules
  included (with the tenant's client certificate, behind the address guard of the way out). The gateway checks no
  permission, version or license. The entry and every other file without a content hash in its name are fetched every
  time, so a new build is live on the next page load; a file with one is kept in Valkey per tenant and module.
  `service-platform` no longer serves module files (`moduleAssetsMiddleware` and `serveModuleAsset` are removed), and its
  unused `durations.proxyTimeout` and `durations.proxyIdleTimeout` are gone.
- ace8786: `service-platform` no longer serves the host page (`FUN-157`, part C): `hostPageMiddleware` and the variable
  `FUNDUS_APP_PLATFORM_DIR` are gone, and its image and chart hold no build of `app-platform` (the chart's `hostPage`
  values are removed). `service-gateway` requires `appPlatformUrl` and is ready only while `app-platform` answers, so
  `app-platform` runs first. The charts set `appPlatformUrl` to the Service of `app-platform`; Compose runs
  `app-platform` on its own network with the gateway, before the gateway.

### Patch Changes

- Updated dependencies [4b1a73e]
  - @fundusstack/core@0.8.0
  - @fundusstack/config@0.3.4
  - @fundusstack/manifest@0.8.3
  - @fundusstack/mtls@0.3.3
  - @fundusstack/server@0.16.1

## 0.30.1

No changes in this release.

## 0.30.0

### Minor Changes

- 68c1efa: `service-platform` takes the tenant of every operation that takes only a platform JWT from that JWT, whatever the host
  (`FUN-168`, part B). A JWT without `tenantId` is an operator's. Only the public operations and those of the
  authorisation server, the host page and the module files take it from the stored address of the host. The admission of
  a product call and the lookups `modules` and `customer-services` take it from the JWT too. `servesServers`,
  `resolveHostTenant` and `hostTenantOf` are gone, and so is the `servers` input of `operationMiddleware`: which
  operations an address reaches is decided by `service-gateway`, from the `servers` of the API document.
  `service-gateway` refuses a bearer JWT whose `tenantId` does not belong to the address (`401`).

## 0.29.0

No changes in this release.

## 0.28.0

### Patch Changes

- Updated dependencies [424fd3a]
  - @fundusstack/server@0.16.0

## 0.27.0

### Minor Changes

- d67fd90: `service-gateway` resolves the tenant of every request by its stored address (`FUN-168`, part A). It asks
  `service-platform` with the new lookup `X-Fundus-Lookup: address` and keeps the answer for `durations.tenantCache`
  (5 s). A host that is no address answers `404` with the body of an unknown path. The address of a suspended tenant
  answers `403`: the new error code `tenant_suspended` below `/api/`, a page that asks people to contact us everywhere
  else. The operator address reaches only the operations for operators, and the address of a tenant none that only the
  operator address serves. A product or customer service that is not enabled now answers exactly like an unknown path
  (`No operation has the path …`).

### Patch Changes

- Updated dependencies [0021684]
  - @fundusstack/core@0.7.0
  - @fundusstack/config@0.3.3
  - @fundusstack/manifest@0.8.2
  - @fundusstack/mtls@0.3.2
  - @fundusstack/server@0.15.1

## 0.26.0

### Minor Changes

- ab1a757: The admission of a call to a product or customer service and the lookups of the gateway read no cookie and no opaque
  token any more (policy § 9.5 (3), `FUN-189`). `service-gateway` gets the receiver's JWT by token exchange, which now
  takes an OAuth access token too (only for the product of its grant) and a customer service of the tenant as
  `audience`, and sends the admission and the lookups that JWT alone. The admission verifies it, no longer mints a JWT,
  and limits per caller instead of per credential; a product the tenant has not enabled is still `404`.

## 0.25.0

### Minor Changes

- 7cf367a: Breaking: every operation of the platform that is neither public nor of the authorisation server accepts only a JWT of
  policy § 9.6 (`productJwt`), no session cookie, operator session or opaque token any more (§ 9.5 (3), (4), `FUN-189`);
  `openapi:export` refuses an operation that does. A client reaches them through `service-gateway`, which exchanges its
  cookie or token. The gateway now exchanges the session of an operator too: on the operator address the token endpoint
  issues the operator's JWT (no `tenantId`, the operator address as `iss`), which the platform accepts while the operator
  is listed in `platform.operators`. The gateway's own token exchange (its client certificate and `X-Fundus-Admission: 1`)
  is no longer counted against the client's rate limit; the request it serves is.

## 0.24.0

### Minor Changes

- 496a215: Exactly the operations of the authorisation server declare `x-fundus-credential: forwarded` (policy § 9.5 (2),
  `FUN-189`): the OAuth and OpenID Connect endpoints, and the operations that issue, read, step up or end a session, an
  MFA factor or a consent, also those of a user (`users/{id}/sessions`, `users/{id}/mfa`, `users/{id}/applications`).
  `openapi:export` refuses the document when an operation declares it wrongly. The gateway forwards them unchanged,
  sends a public operation no session cookie and no `Authorization`, and gives the event stream a JWT instead of the
  cookie or token. It closes such a stream once its session or token is revoked, checked every
  `durations.revocationCheck` (new, `5s`); the platform keeps a stream opened with the gateway's JWT open.
- f3a18b0: The gateway gets the JWT it sends instead of a session cookie or a service account's access token by RFC 8693 token
  exchange at the token endpoint (policy § 9.2 (6), `FUN-189`). `POST /auth/oauth/token` accepts a session ID
  (`subject_token_type` `urn:fundus:params:oauth:token-type:session_id`) or an opaque access token as `subject_token`
  only from `client_id` `service-gateway`, authenticated by the gateway's client certificate of the internal authority
  alone (`tls_client_auth`, RFC 8705), and issues the JWT of the receiver in `audience` (the platform or a service the
  tenant enabled). The lookup `X-Fundus-Lookup: exchange` and the setting `platform.http.behindGateway` are gone: remove
  the setting from `fundus.config.yaml`; the chart no longer sets it. The exchange needs mutual TLS between the gateway and the platform (`gateway.tls`
  and `platform.http.tls`); without it the gateway answers `502` instead of passing the credential on. The Valkey cache
  and its deletion on revocation stay.

## 0.23.0

### Minor Changes

- 6ae068b: **Breaking:** every deployable has a Helm chart of its own, `oci://ghcr.io/funduslabs/charts/service-platform`, `…/service-gateway` and `…/app-platform`, each at the version of its deployable. The platform chart `fundus-platform` includes all three. Its Ingress names only the gateway's Service, NetworkPolicies close `service-platform` and `app-platform`, each deployable runs two replicas with a PodDisruptionBudget and probes, and mutual TLS with cert-manager is on by default.

  - The platform's values move under `service-platform:` (`image`, `replicaCount`, `config`, `products`, `internalSubscribers`, `extraEnv`, …). A product chart registers its product as `fundus-platform.service-platform.products.<slug>`.
  - `secrets.existingSecret` is now `global.fundus.secretName`, and `mtls.*` is now `global.fundus.mtls.*`.
  - `global.fundus.clusterNetworks` is required: the networks the gateway's way out never reaches. The way out is always on, and the event stream idle limit is set (`service-gateway.durations.eventStreamIdleTimeout`, 75 s).
  - From outside, reach `<release>-service-gateway`, not `<release>-fundus-platform`.
  - `service-gateway` gets `config:check` for a rendered `fundus.config.yaml`.

## 0.22.0

### Minor Changes

- 1635d31: **Breaking:** every deployable is published as an image named after it, one tag per version: `ghcr.io/funduslabs/service-platform` (was `ghcr.io/funduslabs/fundus-platform`), `ghcr.io/funduslabs/service-gateway` and `ghcr.io/funduslabs/app-platform`, each with `<major>.<minor>` and `latest` aliases. New versions of the platform appear only under `service-platform`; the versions already published as `fundus-platform` stay as they are, and none is added there. A consumer that pins `fundus-platform` (Compose `FUNDUS_PLATFORM_IMAGE`, the chart's `image.repository`, CI) changes the name together with the version.

## 0.21.0

### Minor Changes

- e186047: A stream of server-sent events (`text/event-stream`) has its own idle limit, `durations.eventStreamIdleTimeout`
  (default `75s`, three heartbeats of `service-platform`'s event stream), instead of `durations.forwardIdleTimeout`. It
  stays open through the silence between two events and is still closed when its service hangs and sends no keep-alive
  comment any more. Every other streamed answer is still closed after `durations.forwardIdleTimeout` of silence, and
  `durations.forwardTimeout` still limits the wait for status and headers. Keep `eventStreamIdleTimeout` above the
  heartbeat of every service behind the gateway.

### Patch Changes

- Updated dependencies [70a6a04]
- Updated dependencies [74bd8ed]
  - @fundusstack/core@0.6.0
  - @fundusstack/server@0.15.0
  - @fundusstack/config@0.3.2
  - @fundusstack/manifest@0.8.1
  - @fundusstack/mtls@0.3.1

## 0.20.0

### Minor Changes

- cb00137: Only `service-gateway` writes the access log (policy § 10.4 (1)): one entry for every request it forwards, with the
  method, the path template of the OpenAPI document of the service that serves it instead of the path of the request
  (§ 10.6 (2)), the status, the duration and the tenant once it is known, and never `sub`, `act`, the client's address,
  the query or the user agent. A path that no document has a template for is logged with a template in which every part
  the client chose is a parameter (`/api/<slug>/{path}`, `/api/x-{name}/{path}`, `/_modules/{path}`, `/{path}`).

  Breaking: `@fundusstack/server` no longer exports `logAccess`, and `service-platform` writes no access log, so a
  proxied call is logged once and no ID of a path reaches the log. A service drops its `logAccess` middleware with this
  version.

### Patch Changes

- Updated dependencies [cb00137]
  - @fundusstack/server@0.14.0

## 0.19.1

No changes in this release.

## 0.19.0

No changes in this release.

## 0.18.1

No changes in this release.

## 0.18.0

No changes in this release.

## 0.17.0

No changes in this release.

## 0.16.0

### Patch Changes

- Updated dependencies [a32b274]
  - @fundusstack/manifest@0.8.0

## 0.15.3

No changes in this release.

## 0.15.2

No changes in this release.

## 0.15.1

### Patch Changes

- 12e2017: The gateway ends with exit code 1 when its way out cannot listen, as it does for a taken public port. Before, it went on
  without the way out, and whatever held the port got the calls of the services, their JWTs included.
- Updated dependencies [3524bd3]
  - @fundusstack/core@0.5.1

## 0.15.0

### Minor Changes

- d3d2b03: Customer services pass the address guard of the way out (FUN-293): a customer service registered at a loopback,
  metadata, cluster or blocked address, or at a name that resolves to one when the gateway connects, answers `502`
  `bad_gateway`, and no connection is opened. Every agent for a server of a tenant is guarded, so later connections, such
  as customer modules, are too. Customer services now need `gateway.wayOut` besides `gateway.tls`, whose networks they
  must not reach; without it a call to one is `502`. The Compose setup sets both.

### Patch Changes

- Updated dependencies [d932dd4]
  - @fundusstack/server@0.13.0

## 0.14.0

### Minor Changes

- 230dfe1: The way out for calls to URLs that tenants entered (FUN-191): with `gateway.wayOut` the gateway listens on a second
  port, where the services of the installation call such URLs with a JWT for `audience=gateway`. It refuses loopback,
  metadata, cluster and blocked networks on the address it connects to, follows no redirect, presents the tenant's
  client certificate and logs the host. Without the setting nothing changes; the Compose setup sets it, so run
  `./generate-certificates.sh` again for the gateway's server certificate.

### Patch Changes

- Updated dependencies [9eddadd]
- Updated dependencies [564bb71]
  - @fundusstack/mtls@0.3.0
  - @fundusstack/server@0.12.0

## 0.13.0

### Minor Changes

- 2f14aae: The gateway forwards `/api/x-<name>/…` to the customer service of the tenant over mutual TLS, with a client
  certificate of the tenant's own authority whose key never leaves the replica, renewed after two thirds of its life, and
  with connections pooled per tenant. It answers `404` to `/_internal/…` from clients.

### Patch Changes

- Updated dependencies [b54ae5d]
- Updated dependencies [a0d2546]
  - @fundusstack/manifest@0.7.0
  - @fundusstack/mtls@0.2.0

## 0.12.0

### Minor Changes

- 0f979b4: With `gateway.tls` the gateway reaches the platform and the products over mutual TLS only: it presents its certificate of
  the internal authority, accepts only a server certificate of that authority, refuses every `http:` address with `502`
  and needs an `https:` `platformUrl`. It reads renewed certificates without a restart. The certificate of an `https:`
  service is now checked against the service's host name, not the `Host` of the client.

### Patch Changes

- Updated dependencies [18e892a]
- Updated dependencies [61dba08]
  - @fundusstack/mtls@0.1.0
  - @fundusstack/server@0.11.0

## 0.11.0

No changes in this release.

## 0.10.1

No changes in this release.

## 0.10.0

### Patch Changes

- Updated dependencies [cb1fdad]
- Updated dependencies [5a4c903]
- Updated dependencies [c93043a]
  - @fundusstack/core@0.5.0
  - @fundusstack/manifest@0.6.0
  - @fundusstack/server@0.10.0
  - @fundusstack/config@0.3.1

## 0.9.1

### Patch Changes

- Updated dependencies [b55722d]
- Updated dependencies [f970adb]
  - @fundusstack/config@0.3.0
  - @fundusstack/core@0.4.0
  - @fundusstack/server@0.9.1
  - @fundusstack/manifest@0.5.1

## 0.9.0

### Minor Changes

- 11d7d84: The gateway exchanges the session cookie or the service account's access token for a platform JWT on the operations of
  `service-platform` that are not part of its authorisation server, and forwards neither the cookie nor the token there
  (policy § 9.5 (2)). Operations that need the session itself (the sessions of a user, the event stream), the authorisation
  server and the operations for operators get the request unchanged; the OpenAPI document marks the first with
  `x-fundus-credential: forwarded`. The gateway checks the `Origin` of writes with a session cookie itself.

  The JWTs are cached in Valkey for less than the 60 seconds they are valid, and revoking a session or token deletes them,
  so it is refused with the next request. Set the new `gateway.valkey.url` to the platform's Valkey (the compose setup
  does); without it the gateway asks the platform on every request.

  Set `platform.http.behindGateway: true` when the gateway is the only way to reach the platform (the compose setup does).
  It is off by default: the platform then exchanges nothing and the gateway forwards the credential as before. The gateway
  now also removes `X-Fundus-Lookup` from the requests of clients.

### Patch Changes

- 206a3e8: The image `fundus-gateway` runs on Node.js 24.24.0 on Alpine 3.25, which fixes the HIGH findings in BusyBox and OpenSSL of the previous base image.
- Updated dependencies [e1b9ff6]
  - @fundusstack/server@0.9.0

## 0.8.0

No changes in this release.

## 0.7.0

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

- fc8d3eb: Add `service-gateway`, the single entry point of an installation, and move the proxy to the products out of `service-platform`. The gateway forwards `/api/<slug>/…` of a product, `/api/platform/…`, `/.well-known/…` and everything else, streamed in both directions, with the image `fundus-gateway`, `/health/live`, `/health/ready` and `/version`. For a call to a product it asks `service-platform` for an admission (tenant, credential, enabled product, rate limits, product JWT) with the header `X-Fundus-Admission: 1`; `service-platform` no longer forwards anything and checks neither `<slug>.use` nor the permission of a route rule: the product does. The `compose` setup puts the gateway between the proxy and the platform replicas.

### Patch Changes

- Updated dependencies [a3ce32a]
- Updated dependencies [1dcf6ff]
- Updated dependencies [f1aff68]
- Updated dependencies [e1d70d0]
- Updated dependencies [bef1074]
- Updated dependencies [85893e3]
- Updated dependencies [1ae137e]
- Updated dependencies [849f115]
- Updated dependencies [2e4763c]
- Updated dependencies [08d1fc5]
- Updated dependencies [fcb6c67]
  - @fundusstack/core@0.3.0
  - @fundusstack/config@0.2.0
  - @fundusstack/manifest@0.5.0
  - @fundusstack/server@0.8.0
