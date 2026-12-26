# @fundusstack/events-server

## 0.84.0

### Minor Changes

- Everything in the repository now has one version: every package, image and chart.

## 0.12.4

### Patch Changes

- Updated dependencies [54b0eff]
- Updated dependencies [046f27b]
  - @fundusstack/core@0.21.0
  - @fundusstack/platform-sdk@0.41.0
  - @fundusstack/server@0.32.2

## 0.12.3

### Patch Changes

- Updated dependencies [42b6eef]
- Updated dependencies [d94c2ce]
- Updated dependencies [0e2bc8e]
  - @fundusstack/platform-sdk@0.40.0
  - @fundusstack/core@0.20.0
  - @fundusstack/server@0.32.1

## 0.12.2

### Patch Changes

- Updated dependencies [216669a]
  - @fundusstack/server@0.32.0

## 0.12.1

### Patch Changes

- Updated dependencies [5f1fa7f]
  - @fundusstack/server@0.31.0

## 0.12.0

### Minor Changes

- 32d6e67: `platformEventTarget` and `platformRelationshipTarget` take `demoPlatformUrl`, the domain the demos of the installation are
  below, so that messages of demos are delivered there.

### Patch Changes

- Updated dependencies [aa1c0c4]
- Updated dependencies [a8159cc]
- Updated dependencies [0c47665]
- Updated dependencies [1327755]
- Updated dependencies [f708eaf]
- Updated dependencies [236a164]
- Updated dependencies [f712034]
- Updated dependencies [ea9efee]
  - @fundusstack/platform-sdk@0.39.0
  - @fundusstack/core@0.19.0
  - @fundusstack/server@0.30.2

## 0.11.2

### Patch Changes

- Updated dependencies [cfc711e]
  - @fundusstack/platform-sdk@0.38.0

## 0.11.1

### Patch Changes

- Updated dependencies [100783f]
  - @fundusstack/core@0.18.0
  - @fundusstack/platform-sdk@0.37.1
  - @fundusstack/server@0.30.1

## 0.11.0

### Minor Changes

- faaf922: `createOutboxDispatcher` takes `isRelationshipTargetReady`: while it returns `false`, relationship changes stay queued without using up an attempt, and events are delivered. The outbox has `lockQueuedRelationships`, for a transaction that queues relationship changes derived from rows it reads.

## 0.10.30

### Patch Changes

- Updated dependencies [762db2a]
- Updated dependencies [a8ed801]
  - @fundusstack/platform-sdk@0.37.0
  - @fundusstack/server@0.30.0

## 0.10.29

### Patch Changes

- Updated dependencies [6fe8b99]
- Updated dependencies [b1c4d01]
- Updated dependencies [1812d96]
- Updated dependencies [17f5394]
- Updated dependencies [e973340]
- Updated dependencies [eeda938]
  - @fundusstack/core@0.17.0
  - @fundusstack/platform-sdk@0.36.0
  - @fundusstack/server@0.29.1

## 0.10.28

### Patch Changes

- Updated dependencies [c1f727c]
- Updated dependencies [112a5b6]
- Updated dependencies [dd13c6c]
  - @fundusstack/core@0.16.0
  - @fundusstack/platform-sdk@0.35.3
  - @fundusstack/server@0.29.0

## 0.10.27

### Patch Changes

- Updated dependencies [3793c26]
- Updated dependencies [a136c6d]
- Updated dependencies [454d7eb]
  - @fundusstack/core@0.15.0
  - @fundusstack/platform-sdk@0.35.2
  - @fundusstack/server@0.28.0

## 0.10.26

### Patch Changes

- Updated dependencies [f7db930]
- Updated dependencies [5b31372]
  - @fundusstack/core@0.14.0
  - @fundusstack/platform-sdk@0.35.1
  - @fundusstack/server@0.27.3

## 0.10.25

### Patch Changes

- Updated dependencies [c8368dc]
  - @fundusstack/platform-sdk@0.35.0

## 0.10.24

### Patch Changes

- Updated dependencies [a728840]
  - @fundusstack/core@0.13.0
  - @fundusstack/platform-sdk@0.34.1
  - @fundusstack/server@0.27.2

## 0.10.23

### Patch Changes

- Updated dependencies [cdc3089]
  - @fundusstack/platform-sdk@0.34.0

## 0.10.22

### Patch Changes

- Updated dependencies [9e3c5cb]
  - @fundusstack/core@0.12.0
  - @fundusstack/platform-sdk@0.33.1
  - @fundusstack/server@0.27.1

## 0.10.21

### Patch Changes

- Updated dependencies [7605188]
- Updated dependencies [bda5b07]
  - @fundusstack/platform-sdk@0.33.0

## 0.10.20

### Patch Changes

- Updated dependencies [24975f3]
  - @fundusstack/server@0.27.0

## 0.10.19

### Patch Changes

- Updated dependencies [6c19189]
  - @fundusstack/platform-sdk@0.32.0

## 0.10.18

### Patch Changes

- Updated dependencies [1f69ae0]
  - @fundusstack/platform-sdk@0.31.0

## 0.10.17

### Patch Changes

- Updated dependencies [13a96b0]
  - @fundusstack/platform-sdk@0.30.0

## 0.10.16

### Patch Changes

- Updated dependencies [1d11e96]
- Updated dependencies [1d11e96]
  - @fundusstack/platform-sdk@0.29.0
  - @fundusstack/core@0.11.0
  - @fundusstack/server@0.26.1

## 0.10.15

### Patch Changes

- Updated dependencies [5e89208]
  - @fundusstack/server@0.26.0

## 0.10.14

### Patch Changes

- Updated dependencies [fb604b2]
  - @fundusstack/platform-sdk@0.28.0

## 0.10.13

### Patch Changes

- Updated dependencies [beaeb1f]
  - @fundusstack/server@0.25.0

## 0.10.12

### Patch Changes

- 149fd9d: Document every parameter and return value of the exported functions and every property of the interfaces in
  JSDoc, and drop citations of old decisions from the comments. No change to the code.
- Updated dependencies [149fd9d]
  - @fundusstack/core@0.10.4

## 0.10.11

### Patch Changes

- Updated dependencies [74a19c4]
  - @fundusstack/server@0.24.0

## 0.10.10

### Patch Changes

- Updated dependencies [8faffda]
  - @fundusstack/server@0.23.0

## 0.10.9

### Patch Changes

- 599d9a9: `createOutboxDispatcher`, `defineOutbox` and `applyQueuedTenantRelationships` are split into smaller functions, and the two type assertions are gone (07 Code style § 7.7 (5), § 7.9 (1)). `platformEventTarget` now refuses an event whose `data` is no object itself instead of leaving that to the SDK; such a message fails as before. The API does not change.

## 0.10.8

### Patch Changes

- Updated dependencies [fa7826c]
  - @fundusstack/platform-sdk@0.27.0

## 0.10.7

### Patch Changes

- 8ad05b7: An event message is no longer delivered while an older relationship change of its tenant is held: claimed by another replica, or reserved by the request that queued it and applies it after the commit. Its consumers now see the relationships queued before it. Before, `service-platform`'s consumer of `platform.tenant.created` failed its first attempt whenever it ran while `POST /tenants` was still applying the tenant's relationships, and the event was retried. A relationship change in backoff, a dead one, or one whose claim ran out holds no event.

## 0.10.6

### Patch Changes

- b3be855: A failed result's error (`{ code, detail, cause }`) is logged with its `code` and a description of its `cause`, never its `detail`. Before, `createLogger` logged it only as `{ name: "object" }`. An `outbox message failed` entry now names the message's `kind` and, for an event, its `eventType` and `eventTarget`, so the failing consumer can be told apart.
- Updated dependencies [b3be855]
  - @fundusstack/core@0.10.1

## 0.10.5

### Patch Changes

- 74be9f0: Breaking for `@fundusstack/platform-sdk`: names and types follow 07 Code style § 7.6 and § 7.7. Every exported interface and type is named `I<Name>` (`IPlatformClient`, `IRelationship`, `IModule`, …); the arguments of a function are `I<Function>Args`, those of the resources' `create` and `update` named after the operation (`CreateCustomerServiceInput` → `ICreateCustomerServiceArgs`, `UpdateNotificationInput` → `IUpdateNotificationArgs`, …); arguments several functions share have names of their own (`PageSizeInput` → `IPageSize`, `ReceiverOptions` → `IReceiver`). The types of the OpenAPI document are conditional types over `components`, and aliases of other interfaces are interfaces extending them. Constants are in UPPER_SNAKE_CASE. The React entry and the generated types are unchanged. The boolean attributes of the API (`enabled`, `read`, `includeSubteams`) follow with the API. The other packages and the host follow the renames.
- Updated dependencies [74be9f0]
  - @fundusstack/platform-sdk@0.26.0

## 0.10.4

### Patch Changes

- 5894452: Every error is logged once, and no log entry or answer holds an error's message or a configured name (policy § 10.4 (3), § 10.6).

  - `@fundusstack/server`: `handleReadiness` takes `{ readinessChecks, logger }` (breaking: `logger` is new) and logs every failing check at `warn` (`readiness check failed`, `check`, and `error` for a check that rejects). A check that rejects is shown as `The readiness check <name> failed.` instead of its message.
  - `@fundusstack/events-server`: a failed outbox message stores the error's name and code as `last_error`, not its message.
  - `@fundusstack/static-server`: `service started` no longer names the configured URL.
  - `service-platform`: a tenant webhook delivery that dies is logged at `error` (`tenant webhook delivery is dead`). Log entries no longer name a configured product or internal subscriber, nor the reason of an unusable manifest; the registry entry of the product shows both. A start step that is not done yet no longer shows the message of its last failure in the readiness answer.

- Updated dependencies [5894452]
- Updated dependencies [756b80e]
  - @fundusstack/server@0.22.0

## 0.10.3

### Patch Changes

- 981731b: Breaking for `@fundusstack/api-client`: names and types follow 07 Code style § 7.6 and § 7.7. Every exported interface is named `I<Name>` (`IApiError`, `IJsonApiClient`, `IListOperations`, `IResourcePage`, …); `JsonApiClientInput` is `ICreateJsonApiClientArgs`; what every request or list takes has a name of its own: `RequestOptions` → `IRequestSettings`, `ListInput` → `IListSelection`, `SortedListInput` → `ISortedListSelection`; `FetchFunction` is an interface with a call signature. The other packages and the host follow the renames.
- Updated dependencies [981731b]
  - @fundusstack/platform-sdk@0.25.3

## 0.10.2

### Patch Changes

- Updated dependencies [5f2ea7a]
  - @fundusstack/server@0.21.0

## 0.10.1

### Patch Changes

- 7c2402b: Breaking for `@fundusstack/server`: names and types follow 07 Code style § 7.6 and § 7.7. Every exported interface and type is named `I<Name>` (`IServerApplication`, `IJsonApiResource`, `IOperationResult`, …); the arguments of a function are `I<Function>Args` (`ListPageInput` → `IReadListPageArgs`, `TelemetryInput` → `ICreateTelemetryArgs`, …), and shared ones have names of their own (`ErrorHandlerInput` → `IErrorHandlerSettings`, `ClientAddressInput` → `IProxiedRequest`, `ListParameterInput` → `IListParameter`); function types are interfaces with a call signature. Booleans: `ServerSettings.validateResponses` → `shouldValidateResponses`, `IdempotencyRecord.withheld` → `isWithheld` (records stored before the upgrade lose the flag; they expire within a day), `allowLoopback` → `isLoopbackAllowed`, the way-out option `refusePrivateNetworks` → `shouldRefusePrivateNetworks`. Constants are in UPPER_SNAKE_CASE. `describeOperation` sets a new request state instead of changing it. The other packages and both services follow the renames.
- 5102d56: `applyQueuedRelationships` waits for a relationship change that another replica holds until that replica has delivered it or its lease has run out, and then claims it itself, instead of giving up after two seconds. Before, a request whose own changes queued behind one that a busy dispatcher held, for example in a batch behind slow events, answered without them, and the caller's next request was refused.
- Updated dependencies [7c2402b]
  - @fundusstack/server@0.20.0

## 0.10.0

### Minor Changes

- 78b6122: Breaking for `@fundusstack/events-server`: names and types follow 07 Code style § 7.6 and § 7.7. Every exported interface and type is named `I<Name>`; the arguments of a function are `I<Function>Args` (`OutboxInput` → `IDefineOutboxArgs`, `OutboxDispatcherInput` → `ICreateOutboxDispatcherArgs`, `PollingWorkerInput` → `IStartPollingWorkerArgs`, `WebhookSignatureInput` → `ISignWebhookArgs`, `WebhookVerificationInput` → `IVerifyWebhookSignatureArgs`, …); `EventTarget` and `OutboxExecute` are interfaces with a call signature. `QueuedRelationshipsOutcome.applied` is `isApplied`. The platform follows the renames.

## 0.9.0

### Minor Changes

- 50535b5: Breaking: `postWebhook` posts only to subscribers the operator configured and checks no address; `WebhookRequest` loses `allowedPrivateAddresses` and `configuredByOperator`. An endpoint a tenant entered must leave through the way out of `service-gateway` (`createWayOutFetch` of `@fundusstack/server`, policy § 9.5 (6)).

### Patch Changes

- Updated dependencies [93b8be9]
- Updated dependencies [e23b77d]
  - @fundusstack/platform-sdk@0.25.2
  - @fundusstack/server@0.19.0

## 0.8.14

### Patch Changes

- af86488: Use the renamed types of `@fundusstack/core` (`IEventEnvelope`, `IActor`, `ILogger` and the others of 07 Code style § 7.6). No change in behaviour.
- Updated dependencies [af86488]
- Updated dependencies [af86488]
  - @fundusstack/platform-sdk@0.25.1
  - @fundusstack/server@0.18.3
  - @fundusstack/core@0.10.0

## 0.8.13

### Patch Changes

- Updated dependencies [1dac9d5]
  - @fundusstack/platform-sdk@0.25.0

## 0.8.12

### Patch Changes

- Updated dependencies [b078b43]
  - @fundusstack/platform-sdk@0.24.0
  - @fundusstack/server@0.18.2

## 0.8.11

### Patch Changes

- f2f7f17: Module-level values follow 07 Code style § 7.12: sets of names are `as const` arrays, computed numbers and strings are written as their value, and what was created at import is created on first use: the private address list of webhook checks, the schemas, scenario states and claimed ports of the test helpers (the port claims are released at exit as before, now registered on the first claim). `testing` reads the environment it hands to started services in a `config/` function. The public API is unchanged.
- Updated dependencies [a2320e8]
- Updated dependencies [f2f7f17]
  - @fundusstack/platform-sdk@0.23.1
  - @fundusstack/core@0.9.1
  - @fundusstack/server@0.18.1

## 0.8.10

### Patch Changes

- Updated dependencies [9778138]
  - @fundusstack/platform-sdk@0.23.0

## 0.8.9

### Patch Changes

- 280a6b6: The source files lie in the folders of 07 Code style § 7.2 (`modules/targets/`, `modules/webhooks/`; the outbox and workers in `constants/`, `interfaces/`, `services/`). The public API is unchanged.
- Updated dependencies [2147adf]
  - @fundusstack/server@0.18.0
  - @fundusstack/platform-sdk@0.22.0

## 0.8.8

### Patch Changes

- Updated dependencies [f970837]
- Updated dependencies [eaa9f25]
  - @fundusstack/platform-sdk@0.21.1
  - @fundusstack/server@0.17.0

## 0.8.7

### Patch Changes

- Updated dependencies [ee3ace6]
- Updated dependencies [ee3ace6]
  - @fundusstack/core@0.9.0
  - @fundusstack/platform-sdk@0.21.0
  - @fundusstack/server@0.16.2

## 0.8.6

### Patch Changes

- Updated dependencies [ee778f2]
  - @fundusstack/platform-sdk@0.20.0

## 0.8.5

### Patch Changes

- 758950a: `PlatformTargetInput.credentials` no longer names the removed `createProductCredentials`; pass
  `createServiceCredentials` of `@fundusstack/platform-sdk` (`FUN-190`).
- Updated dependencies [4b1a73e]
- Updated dependencies [0b86129]
  - @fundusstack/core@0.8.0
  - @fundusstack/platform-sdk@0.19.0
  - @fundusstack/server@0.16.1

## 0.8.4

### Patch Changes

- Updated dependencies [424fd3a]
  - @fundusstack/platform-sdk@0.18.0
  - @fundusstack/server@0.16.0

## 0.8.3

### Patch Changes

- Updated dependencies [0d0d84a]
- Updated dependencies [0021684]
  - @fundusstack/platform-sdk@0.17.1
  - @fundusstack/core@0.7.0
  - @fundusstack/server@0.15.1

## 0.8.2

### Patch Changes

- Updated dependencies [18b93d5]
  - @fundusstack/platform-sdk@0.17.0

## 0.8.1

### Patch Changes

- Updated dependencies [7956f6b]
  - @fundusstack/platform-sdk@0.16.0

## 0.8.0

### Minor Changes

- ea43ffc: Carry the trace context through the outbox (policy § 10.7). `OutboxTransaction.traceparent` makes every event
  `emitEvent` creates carry the span of the state change. With `telemetry`, the dispatcher handles every message and
  `startPollingWorker` runs every round and every `whenIdle` in a span of its own; an event's span continues the event's
  trace and links to it. `EventDelivery.trace` is the span of the message: `platformEventTarget` sends it as
  `traceparent`, with the event's own in the body. `runRound` and `whenIdle` get the trace context of their span. The
  package depends on `@fundusstack/server` now.

### Patch Changes

- Updated dependencies [70a6a04]
- Updated dependencies [74bd8ed]
- Updated dependencies [5722020]
  - @fundusstack/core@0.6.0
  - @fundusstack/server@0.15.0
  - @fundusstack/platform-sdk@0.15.0

## 0.7.0

### Minor Changes

- c464901: Add `reserveQueuedRelationships` to the outbox: at the end of the transaction that queued them, it keeps the tenant's
  relationship changes from the dispatcher's batches for `reservationMs` (a new input of `defineOutbox`, default one
  minute), so `applyQueuedRelationships` right after the commit applies them itself instead of waiting for a replica that
  claimed them in a batch and is busy with older messages. The reservation is a lease: what a crashed or timed-out caller
  did not apply goes to the dispatcher once it ends.

## 0.6.4

### Patch Changes

- Updated dependencies [87d794a]
  - @fundusstack/platform-sdk@0.14.0

## 0.6.3

### Patch Changes

- Updated dependencies [7e4b279]
  - @fundusstack/platform-sdk@0.13.0

## 0.6.2

### Patch Changes

- Updated dependencies [65a2417]
- Updated dependencies [5ad4899]
- Updated dependencies [865eb11]
- Updated dependencies [31b5659]
- Updated dependencies [17a6c7f]
  - @fundusstack/platform-sdk@0.12.0

## 0.6.1

### Patch Changes

- Updated dependencies [da09422]
  - @fundusstack/platform-sdk@0.11.0

## 0.6.0

### Minor Changes

- 2c4b0a6: Breaking: `defineOutbox`, `createOutboxDispatcher` and `outboxTableSql` return an `IResult` with `invalid_config` for
  an invalid table name or targets instead of throwing; `Outbox.enqueueEvent` returns an `IResult` with
  `invalid_request` for an event of another tenant. `EventTarget`, `RelationshipTarget` and `OutboxHandling.process`
  return a `Promise` of an `IResult`: a failed result, or a rejection, makes the outbox retry. `postWebhook` returns the
  status or the error as an `IResult`.

### Patch Changes

- Updated dependencies [5c4ce08]
  - @fundusstack/platform-sdk@0.10.0

## 0.5.0

### Minor Changes

- d4d03ec: **Breaking:** `POST /api/platform/v1/events` takes the events of service accounts, customer services included, and no
  longer lets the sender choose the event's id.

  - The request has no `id`; one is refused (`400`). The platform assigns a UUIDv7 and answers with it.
  - `Idempotency-Key` is required (1 to 255 characters), unique per tenant and producing service. The same content
    again is `200`, other content `409`.
  - The caller needs `platform.publish_events`, which the platform gives the service account of every configured service
    and the one a customer service names. Every other principal is `403 permission_missing`.
  - A customer service publishes only types that start with its own slug (`x-…`). No product slug may start with `x-`.
  - Customer services have an optional `serviceAccount` relationship, the account that delivers their events, and their
    events reach webhook subscriptions.

  `platform-sdk`: `events.publish(event, { idempotencyKey? })` sends the key (default: `event.id`) instead of the id and
  returns `{ status, id }` with the id the platform assigned. `CustomerService` has `serviceAccountId`, and the create
  and update inputs take it.

  `events-server`: `platformEventTarget` sends the outbox message id as `Idempotency-Key`.

  `testing`: the fake platform behaves like the platform, and `ReceivedPlatformEvent` has `idempotencyKey`.

  Services that consume `platform-sdk` or `events-server` as released packages (`fundus-mcp-gateway`) have to upgrade
  with the platform: earlier versions send an `id` and no `Idempotency-Key`, which this platform refuses (`400`).

### Patch Changes

- c10adf6: `OutboxMessage` is an interface instead of a type alias (policy 07 § 7.7 (1)). Its properties are unchanged.
- Updated dependencies [15ca47c]
- Updated dependencies [cb1fdad]
- Updated dependencies [d4d03ec]
- Updated dependencies [4296ecd]
- Updated dependencies [8217e41]
  - @fundusstack/platform-sdk@0.9.0
  - @fundusstack/core@0.5.0

## 0.4.2

### Patch Changes

- Updated dependencies [f970adb]
  - @fundusstack/core@0.4.0
  - @fundusstack/platform-sdk@0.8.1

## 0.4.1

### Patch Changes

- 928a411: `createServiceCredentials({ platformUrl, serviceSlug, authentication })` gets the JWTs of a service as policy § 9.7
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

- Updated dependencies [20fbdaf]
- Updated dependencies [a37d4c1]
- Updated dependencies [928a411]
  - @fundusstack/platform-sdk@0.8.0

## 0.4.0

### Minor Changes

- e0b4d86: Internal webhook subscribers are configuration of the installation, and one implementation delivers all webhooks.

  - New section `platform.internalSubscribers` (`name`, `url`, `eventTypes`, `secret`): any service of the installation, a product or not (the MCP gateway, `service-operator`), receives the events of every tenant by event type alone. `platform.products[].webhooks` is gone and fails the start with a message. The Helm chart has the values `internalSubscribers` (by name, with `secretRef`) instead of `products.<slug>.webhooks`.
  - A delivery to an internal subscriber no longer depends on enablement: the platform events `platform.product.*` and the events of products that are not enabled for a tenant reach every subscriber whose types match. Tenant subscriptions still get no events of a product that is not enabled for their tenant.
  - One table `webhooks_delivery` is the delivery log of tenant subscriptions and internal subscribers (`subscription_id` or `subscriber`, migration 0024 moves the rows of `webhooks_product_delivery` and drops it), one claim, one record and one worker (`startWebhookDeliveryWorker`). Every claim has a token, so a replica whose lease ran out records nothing, also for tenant subscriptions. The delivery operations of tenants list deliveries to subscriptions only.
  - `@fundusstack/events-server` no longer exports `webhookEventTarget` and `WebhookTargetInput`: only the platform delivers webhooks.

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

### Patch Changes

- 349f597: The tests moved from `src/` to `test/` and import the package only by its name. The published code is
  unchanged.
- c0d1198: The tests mock the network with MSW. The published code is unchanged.
- Updated dependencies [a3ce32a]
- Updated dependencies [6451ca1]
- Updated dependencies [9b318f9]
- Updated dependencies [1dcf6ff]
- Updated dependencies [f1aff68]
- Updated dependencies [e1d70d0]
- Updated dependencies [cca5348]
- Updated dependencies [8d201c2]
- Updated dependencies [bef1074]
- Updated dependencies [1ae137e]
- Updated dependencies [8ac8d3b]
- Updated dependencies [b6efda1]
- Updated dependencies [4cb2603]
- Updated dependencies [63c6dd0]
  - @fundusstack/platform-sdk@0.7.0
  - @fundusstack/core@0.3.0

## 0.3.0

### Minor Changes

- f668fa6: **Breaking:** the authorisation API and the acceptance of invitations speak
  JSON:API (`application/vnd.api+json`), errors included.

  - `POST /authz/evaluations` reads and returns one `evaluations` resource, with
    `attributes.checks` and `attributes.results`.
  - `PATCH /authz/relationships` is now `POST /authz/relationship-updates`
    (`createRelationshipUpdate`): one `relationship-updates` resource with
    `attributes.updates`, answered `201` with `Fundus-ZedToken`.
  - `GET /authz/relationships` and `GET /authz/resources` answer resources with
    the full cursor pagination profile; `page[size]` defaults to 50 and is at
    most 200.
  - `POST /auth/invitations/accept` reads an `invitation-acceptances` document
    and accepts `Idempotency-Key`; a retry with the same key is `409`.

  The methods of `@funduslabs/platform-sdk` keep their signatures; `pageSize` of
  `authz.listResources` and `authz.listRelationships` is at most 200. The fake
  platform of `@funduslabs/testing` serves the same API.

- edb8908: Events take the plain webhook envelope: `id`, `type`, `tenantId`, `occurredAt`, `actor`, `data` and an
  optional `audience`.

  Breaking:

  - `FundusEvent`, `createEvent`, `source` and `Actor.displayName`/`pseudonymous` are gone; use
    `EventEnvelope`. An actor has `type` (`user`, `service_account`, `operator`, `system`), `id` (not for
    `system`) and `act`; a pseudonym is recognised by its `psn_` id.
  - Every event type is `<slug>.<resource>.<event>`: the platform's start with `platform.`
    (`platform.user.deleted`), and `POST /events` accepts only types that start with the sending product's slug.
    Webhook subscribers in `fundus.config.yaml` need the new names; stored tenant subscriptions are migrated.
  - `POST /events` refuses any other member of the actor. `platform.tenant.created` has no `slug` in `data`,
    `platform.tenant.owner_access_reset` no `reason`.
  - `defineOutbox` takes no `source`; `createPseudonymizer` takes `slug` instead of `eventPrefix` and `source`,
    and emits `<slug>.pseudonym.reidentified`.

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

### Patch Changes

- Updated dependencies [f668fa6]
- Updated dependencies [1681358]
- Updated dependencies [008d53c]
- Updated dependencies [1681358]
- Updated dependencies [c20c39f]
- Updated dependencies [edb8908]
- Updated dependencies [c6b048d]
- Updated dependencies [2512fa7]
  - @funduslabs/platform-sdk@0.6.0
  - @funduslabs/core@0.2.0

## 0.2.4

### Patch Changes

- Updated dependencies [f53eebc]
- Updated dependencies [17850f6]
- Updated dependencies [87950ac]
- Updated dependencies [5128b5d]
  - @funduslabs/platform-sdk@0.5.0

## 0.2.3

### Patch Changes

- Updated dependencies [abf8a66]
- Updated dependencies [f92a536]
- Updated dependencies [ac6d715]
- Updated dependencies [29e4a1d]
  - @funduslabs/platform-sdk@0.4.0

## 0.2.2

### Patch Changes

- Updated dependencies [c0b0d2d]
- Updated dependencies [c13e459]
- Updated dependencies [97d2a97]
- Updated dependencies [1c1efb5]
  - @funduslabs/platform-sdk@0.3.0

## 0.2.1

### Patch Changes

- 3538908: The README lists every export of the package, its types included.
- Updated dependencies [d272382]
- Updated dependencies [3538908]
  - @funduslabs/platform-sdk@0.2.1
  - @funduslabs/core@0.1.1

## 0.2.0

### Minor Changes

- 510c25a: `postWebhook` takes `configuredByOperator: true` for endpoints from `fundus.config.yaml` (such as the platform's deliveries to a product's origin), which may resolve to private addresses. Every delivery opens its own connection, so no pooled connection skips the address check. The README shows how a product receives and verifies webhooks, idempotent by `webhook-id`.
- ec4be31: Add the transactional outbox, extracted from service-platform, for products on their own table: `defineOutbox` (`emitEvent`, `enqueueEvent`, `enqueueRelationshipWrite`, `enqueueRelationshipDelete` inside the caller's transaction, one message per event target), `createOutboxDispatcher` (lease and `FOR UPDATE SKIP LOCKED`, the lease confirmed before each delivery and outcomes fenced, exponential backoff, `dead` after `maxAttempts`, retention of processed messages, relationship changes of a tenant in queue order with queuing serialised per tenant, `applyQueuedRelationships` reporting whether the caller's messages were applied) and `outboxTableSql`, the table products copy into their migrations. Delivery targets (credentials checked against the message's tenant): `platformEventTarget` (`POST /events` with the product credential of the event's tenant), `platformRelationshipTarget` (`PATCH`/`DELETE /authz/relationships`, the ZedToken handed to `onZedToken`) and `webhookEventTarget` (Standard Webhooks). `isForbiddenAddress` also refuses the local-use translation prefix `64:ff9b:1::/48` (RFC 8215).

### Patch Changes

- Updated dependencies [4613f4f]
  - @funduslabs/platform-sdk@0.2.0

## 0.1.0

### Minor Changes

- b170d59: Add `@funduslabs/events-server`, extracted from service-platform: `dispatchOutboxMessage`, `startPollingWorker`, `exponentialBackoff` and Standard Webhooks (`createWebhookSecret`, `signWebhook`, `verifyWebhookSignature`, `postWebhook`, `isForbiddenAddress`).

### Patch Changes

- Updated dependencies [e1678dc]
- Updated dependencies [d9f1fe2]
- Updated dependencies [4b209a6]
  - @funduslabs/core@0.1.0
