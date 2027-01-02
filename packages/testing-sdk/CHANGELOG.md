# @fundusstack/testing-sdk

## 0.92.1

### Patch Changes

- Updated dependencies [7f46fc4]
  - @fundusstack/platform-sdk@0.92.1
  - @fundusstack/server-sdk@0.92.1

## 0.92.0

### Patch Changes

- Updated dependencies [62aaa0e]
  - @fundusstack/platform-sdk@0.92.0
  - @fundusstack/server-sdk@0.92.0

## 0.91.0

### Patch Changes

- Updated dependencies [af4ad71]
  - @fundusstack/platform-sdk@0.91.0
  - @fundusstack/server-sdk@0.91.0

## 0.90.0

### Minor Changes

- cd2082c: `setDemoMode` of the fake platform takes `handedOverAt` and `peopleCount`, and the step `the organization "acme" is a demo that was
  handed over 28 days ago and has had 10 people` sets them. Without them the platform does not know them.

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

### Minor Changes

- f19edfd: `service-gateway`, the single entry point of an installation, is now called `service-proxy`. The slug `gateway` is free for a
  product, and the platform reserves `proxy` instead. Update every service, chart and configuration of an installation together: an old
  and a new part do not work with each other.

  | Before                                                   | Now                                               |
  | -------------------------------------------------------- | ------------------------------------------------- |
  | Image, chart and Helm values `service-gateway`           | `service-proxy`                                   |
  | Section `gateway:` of `fundus.config.yaml`               | `proxy:`; a file with only the old one is refused |
  | Common name and `client_id` `service-gateway`            | `service-proxy`                                   |
  | Audience `gateway` of the way out (`WAY_OUT_AUDIENCE`)   | `proxy`                                           |
  | Service `<release>-service-gateway-way-out`              | `<release>-service-proxy-way-out`                 |
  | `/api/platform/v1/gateway-routes`                        | `/api/platform/v1/proxy-routes`                   |
  | Events `platform.gateway_route.*`                        | `platform.proxy_route.*`                          |
  | `gatewayRoutes`, `IGatewayRoute` and the types around it | `proxyRoutes`, `IProxyRoute`                      |

  A migration renames the table of the routes and keeps its rows; webhook subscriptions to the old event types follow. `loadFundusConfig` takes
  `formerSection`, the name a section had before.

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

### Minor Changes

- ecfb862: `findScenarioTagProblems` and `checkApiCoverage` no longer ask for a scenario of a documented `429`: the gateway answers it in front of every operation, so the scenarios of its rate limits prove it once. A scenario may still carry the tag of a documented `429`.

### Patch Changes

- @fundusstack/server-sdk@0.85.0
  - @fundusstack/platform-sdk@0.85.0

## 0.84.0

### Minor Changes

- `@fundusstack/testing-sdk` replaces `@fundusstack/testing`, which is no longer published. It has no root import. Nothing
  it exports changed, only where it is imported from:

  | Now                                           | From `@fundusstack/testing`                                                   |
  | --------------------------------------------- | ----------------------------------------------------------------------------- |
  | `@fundusstack/testing-sdk/environment`        | Containers, images, processes and commands, databases, ports and mails        |
  | `@fundusstack/testing-sdk/steps`              | `defineResponseSteps`, HTTP exchanges, `interpolate`, `waitUntil`             |
  | `@fundusstack/testing-sdk/fakes`              | `startFakePlatform`, `defineFakePlatformSteps`, `startFakeSecretSource`       |
  | `@fundusstack/testing-sdk/contract`           | `defineContractSteps`, `defineDatabaseContractSteps`, `checkContractCoverage` |
  | `@fundusstack/testing-sdk/coverage`           | The API coverage gate, `findScenarioTagProblems`, `resetCoverage`             |
  | `@fundusstack/testing-sdk/contract/*.feature` | `@fundusstack/testing/contract/*.feature`                                     |

  `scripts/renamePackages.ts` of the stack repository knows the path of every export.

- Everything in the repository now has one version: every package, image and chart.

### Patch Changes

- `buildServiceImage` runs `docker build`, so it needs the Docker CLI with BuildKit. It uses the registry login of the
  machine for the base images, and a failed build ends with the output of the build instead of `Failed to build image`.

## 0.37.3

### Patch Changes

- 4f4585f: `startFakePlatform` listens only once the fake platform can answer. A request that came earlier, such as from a service of
  another test run that still knew the port, ended the test process with `Cannot access 'state' before initialization`.

## 0.37.2

### Patch Changes

- Updated dependencies [54b0eff]
  - @fundusstack/core@0.21.0
  - @fundusstack/authz@0.15.2
  - @fundusstack/manifest@0.12.2
  - @fundusstack/mtls@0.6.10

## 0.37.1

### Patch Changes

- Updated dependencies [d94c2ce]
  - @fundusstack/core@0.20.0
  - @fundusstack/authz@0.15.1
  - @fundusstack/manifest@0.12.1
  - @fundusstack/mtls@0.6.9

## 0.37.0

### Minor Changes

- 2abe5ed: `IContractService` has two optional members for a service with operations that exist only at another address: `isServed` leaves
  them out of the contract feature `authentication`, and `send` lets a scenario of the service call exactly them there with the
  same steps. Nothing changes for a service that sets neither.
- 2c8b61b: The fake platform answers `GET /organization/demo-mode`: `setDemoMode` and the steps `the organization {string} is a demo`
  and `the platform does not say whether the organization {string} is a demo` choose between a demo, no demo and no answer.

### Patch Changes

- Updated dependencies [0c47665]
- Updated dependencies [201361d]
- Updated dependencies [598c2bb]
- Updated dependencies [ea9efee]
- Updated dependencies [5a0ff92]
  - @fundusstack/core@0.19.0
  - @fundusstack/manifest@0.12.0
  - @fundusstack/authz@0.15.0
  - @fundusstack/mtls@0.6.8

## 0.36.2

### Patch Changes

- Updated dependencies [100783f]
  - @fundusstack/core@0.18.0
  - @fundusstack/authz@0.14.1
  - @fundusstack/manifest@0.11.2
  - @fundusstack/mtls@0.6.7

## 0.36.1

### Patch Changes

- Updated dependencies [b5cbaca]
  - @fundusstack/authz@0.14.0

## 0.36.0

### Minor Changes

- 131ab35: Breaking: the fake platform answers the creation of a service account credential with the secret in `meta.credential`, as the platform does.
- 6d7b272: `startFakeSecretSource` takes `url`, the `aud` its tokens must have when it is reached through another server.

### Patch Changes

- Updated dependencies [6fe8b99]
  - @fundusstack/core@0.17.0
  - @fundusstack/authz@0.13.1
  - @fundusstack/manifest@0.11.1
  - @fundusstack/mtls@0.6.6

## 0.35.1

### Patch Changes

- Updated dependencies [41099c9]
- Updated dependencies [c1f727c]
- Updated dependencies [f36aa37]
  - @fundusstack/authz@0.13.0
  - @fundusstack/core@0.16.0
  - @fundusstack/manifest@0.11.0
  - @fundusstack/mtls@0.6.5

## 0.35.0

### Minor Changes

- 1ab5c6a: The fake platform knows the permission `platform.manage_secrets` and the definitions `secrets/folder` and `secrets/secret`.

### Patch Changes

- Updated dependencies [7ab27da]
- Updated dependencies [3793c26]
  - @fundusstack/authz@0.12.0
  - @fundusstack/core@0.15.0
  - @fundusstack/manifest@0.10.6
  - @fundusstack/mtls@0.6.4

## 0.34.0

### Minor Changes

- f4755a9: `startFakeSecretSource` plays a secret source of the contract `secretSource.v1.json` of `@fundusstack/secrets`, with fixed secrets in memory by tenant and full path (`{ [tenantId]: { "/payments/db/DB_PASSWORD": "…" } }`): `GET /status`, `GET /secret-entries` with cursor pagination and `POST /secret-resolutions` with a result per entry. It accepts a JWT with `aud` its `url`, a `tenantId` and an `exp` at most 60 seconds ahead, records every resolved entry in `resolutions`, and has `setSecret`, `removeSecret` and `setAvailable`. It also serves as a reference for people who build a source.

  Breaking: `startFakeSecretProvider`, `IFakeSecretProvider` and `IStartFakeSecretProviderArgs` are removed. `IRemoveSecretArgs` and `IFakeSecretResolution` name a `path` and a `name` instead of a `reference`; `setSecret` takes `ISetSecretArgs` with a `value`. The fake platform no longer issues a JWT for the audience `secret-provider`.

### Patch Changes

- Updated dependencies [f7db930]
  - @fundusstack/core@0.14.0
  - @fundusstack/authz@0.11.4
  - @fundusstack/manifest@0.10.5
  - @fundusstack/mtls@0.6.3

## 0.33.1

### Patch Changes

- Updated dependencies [a728840]
  - @fundusstack/core@0.13.0
  - @fundusstack/authz@0.11.3
  - @fundusstack/manifest@0.10.4
  - @fundusstack/mtls@0.6.2

## 0.33.0

### Minor Changes

- 7febcf6: The secret provider gets JWTs of its own audience, `secret-provider` (`SECRET_PROVIDER_AUDIENCE` of `@fundusstack/secrets`).

  - `@fundusstack/service-platform`: the client credentials grant issues a service's JWT for `audience=secret-provider`; token exchange, `jwt-bearer` and the tokens of a tenant's service accounts never do (`invalid_target`). No product may be named `secret-provider`.
  - `@fundusstack/secrets`: `createSecretProviderClient` calls `token` with `{ tenantId, audience: "secret-provider" }` (`ISecretProviderTokenRequest`); the contract names the audience and a `401` for any other. Pass the audience on, e.g. `token: ({ tenantId, audience }) => serviceCredentials.forTenant(tenantId, { audience }).credential()`.
  - Breaking for `@fundusstack/testing`: `startFakeSecretProvider` answers `401` to a token whose `aud` is not `secret-provider`. The fake platform issues such JWTs for client credentials.
  - `@fundusstack/platform-sdk`: the generated types describe the new audience.

## 0.32.1

### Patch Changes

- Updated dependencies [9e3c5cb]
  - @fundusstack/core@0.12.0
  - @fundusstack/authz@0.11.2
  - @fundusstack/manifest@0.10.3
  - @fundusstack/mtls@0.6.1

## 0.32.0

### Minor Changes

- 43d08ef: `startOtelCollector` takes `shouldKeepRecords`. With `false` it keeps none of the spans and metric points it receives. A run that shares the collector between workers, which each follow their own receiver with `followOtelCollector`, passes it: the process that started the collector kept every record of the run and ran out of heap on long runs.

### Patch Changes

- Updated dependencies [ca9686a]
  - @fundusstack/mtls@0.6.0

## 0.31.0

### Minor Changes

- e06a376: The fake platform serves the service accounts of the platform API (create, read, delete, give permissions, create and revoke client secrets), lets such an account sign in with its secret, and serves the organisation's certificate authority. `serviceAccountsOf` and `certificateAuthorityOf` read them in steps.

## 0.30.3

### Patch Changes

- Updated dependencies [1d11e96]
  - @fundusstack/core@0.11.0
  - @fundusstack/authz@0.11.1
  - @fundusstack/manifest@0.10.2

## 0.30.2

### Patch Changes

- 65bf10d: The contract features moved from `contract/` to `features/contract/` in the package, the folder that policy 02 § 2.5 allows for a published Cucumber suite. The export `@fundusstack/testing/contract/<feature>.feature` is unchanged, so services that resolve the features through it need no change.

## 0.30.1

### Patch Changes

- Updated dependencies [5e89208]
  - @fundusstack/authz@0.11.0

## 0.30.0

### Minor Changes

- 15d9dbe: The contract steps take the option `requestHeaders`: headers every contract request carries besides its own, computed
  for each request, e.g. an `X-Forwarded-For` of its own behind a gateway that limits requests per client address.

## 0.29.1

### Patch Changes

- 0110249: Split the long and complex functions of the fake platform, the fake secret provider, the coverage gate, the
  containers and the step definitions, and replace the type assertions with type guards, `Reflect.get` and zod. No
  change to the public API or the step texts. The answers of Mailpit's search and message API are parsed with zod, so
  an answer without the fields the steps read fails with a `ZodError`.

## 0.29.0

### Minor Changes

- 2a42c03: The contract steps no longer read the outbox, so the service tests touch no data store. The `outbox` option of
  `defineContractSteps` is gone, with the `IContractOutbox` type and the hooks that read after every step which
  events the outbox received. `checkContractCoverage` checks only the two-tenant probes now: its result has no
  `operationsWithEvents` and `operationsWithoutEvents` any more. That a scenario shows each declared event is checked
  from the feature files by `findScenarioTagProblems`, which wants a scenario tagged `@event:<type>`. Remove the
  `outbox` option from the contract options of a service.

### Patch Changes

- 4f8f595: Document every parameter and return value of the exported functions and every property of the interfaces in
  JSDoc, and drop citations of old decisions from the comments and from the message of the schema fragment step.

## 0.28.0

### Minor Changes

- f3a3d08: The contract features that read the database directly, `dataIsolation` and `deletion`, are database tests now (policy 06 § 6.6). `defineContractSteps` no longer registers their steps; register them with the new `defineDatabaseContractSteps(options)` in the Cucumber configuration of the service's `test:database`, and list the two features there instead of in the service tests.

## 0.27.0

### Minor Changes

- fb8e289: The contract feature `moduleBoundaries` and the option `modules` (`IContractModules`) are gone. That no internal module reaches into another is now checked by lint: `fundus/no-module-import` for imports and the new `fundus/no-foreign-table` for table names in a module's strings, with the tables read from the service's `migrations/*.sql`.

## 0.26.1

### Patch Changes

- 4aac341: Local boolean variables and callback parameters start with `is`, `has`, `can` or `should` (07 Code style § 7.6 (3)). Internal names only; the API does not change.
- Updated dependencies [6a740dd]
  - @fundusstack/core@0.10.3

## 0.26.0

### Minor Changes

- c23dfe2: The fixture state is readonly (07 Code style § 7.7 (3)). **Breaking:** a world that extends `IExchangeWorld`
  implements `recordExchange(exchange)`, which adds the exchange to its `exchanges`; the steps no longer push to
  the array. `IExchangeWorld.exchanges` and `backgroundRequests`, `IFakePlatform.receivedEvents()` and
  `IFakeSecretProvider.resolutions` are readonly arrays. "the request I started answers {int}" checks the
  started requests oldest first without removing them from `backgroundRequests`.

## 0.25.0

### Minor Changes

- fa7826c: Breaking: booleans of the platform API and configuration start with `is`, `has`, `can` or `should` (07 Code style § 7.6 (3)).

  API attributes and query parameters of `service-platform` (and the types of `platform-sdk`):

  - `products`: `enabled` → `isEnabled`, `oauthResource` → `isOAuthResource`; `filter[enabled]` → `filter[isEnabled]`, `filter[usable]` → `filter[isUsable]`
  - `tenant-products`: `enabled` → `isEnabled`, `filter[enabled]` → `filter[isEnabled]`
  - `local-modules`: `enabled` → `isEnabled`
  - `evaluations`, `subject-evaluations`: `results[].allowed` → `results[].isAllowed`
  - `authorization-decisions`: `approved` → `isApproved`
  - `users`: `breakGlass` → `isBreakGlass`, `mfaEnabled` → `isMfaEnabled`; meta `sendWelcomeEmail` → `shouldSendWelcomeEmail`
  - `sessions`: `breakGlass` → `isBreakGlass`, `current` → `isCurrent`, `mfa` → `hasMfa`
  - `tenants`, `organization`: `settings.security.mfaRequired` → `settings.security.isMfaRequired` (migration 0039 renames it in the stored settings)
  - `notifications`: `read` → `isRead`, `filter[read]` → `filter[isRead]`
  - assignment meta: `includeSubteams` → `shouldIncludeSubteams`
  - list meta: `rangeTruncated` → `isRangeTruncated`

  Configuration keys of `service-platform`: `http.validateResponses` → `http.shouldValidateResponses`, `oauth.jwksUri.allowHttp` → `oauth.jwksUri.isHttpAllowed`, `oauth.jwksUri.allowPrivateNetworks` → `oauth.jwksUri.canReachPrivateNetworks`, `webhooks.allowHttp` → `webhooks.isHttpAllowed`. The service refuses to start with an old key and names the new one.

  `platform-sdk`: `localModules.create`/`update` take `isEnabled`, `notifications.update` takes `isRead`, `notifications.list`/`page` filter by `isRead`, assignees carry `shouldIncludeSubteams`. `testing`: the fake platform answers evaluations with `isAllowed`, and its interfaces use the new boolean names (`isEnabled`, `isRequired`, `hasPassed`, …).

## 0.24.0

### Minor Changes

- ff39a39: Breaking: names and types follow 07 Code style § 7.6 and § 7.7. Every exported interface and type is named `I<Name>` (`IFakePlatform`, `IExchangeWorld`, `IHttpExchange`, `IReceivedResponse`, `ICoverageGate`, …); the arguments of a function are `I<Function>Args`, and arguments several functions share have names of their own (`ApiCoverageInput` → `IApiCoverageSettings`, `ApiCallInput` → `IRecordedCall`, `ContractStepsInput` → `IContractSteps`, `ContainerImageInput` → `IContainerImage`, …); type parameters are `TValue`; the constants are `CONTAINER_IMAGES`, `PLATFORM_PERMISSIONS` and `FAKE_PLATFORM_ERROR_HEADER`. The boolean names and the `readonly` of the mutable fixture state follow separately.

## 0.23.0

### Minor Changes

- 3759674: A feature run can share its infrastructure between workers: every container starter takes a `name` on the network, `startPostgres` takes `maxConnections`, `startOtelCollector` takes `receivers` (one OTLP receiver per worker, each marking its exports), `followOtelCollector` reads one receiver's exports from the collector's log in any process, and `followContainerLines` follows the stdout of a running container. `startMailpit`'s `name` moved to the shared input.

### Patch Changes

- Updated dependencies [b3be855]
  - @fundusstack/core@0.10.1

## 0.22.1

### Patch Changes

- 74be9f0: Breaking for `@fundusstack/platform-sdk`: names and types follow 07 Code style § 7.6 and § 7.7. Every exported interface and type is named `I<Name>` (`IPlatformClient`, `IRelationship`, `IModule`, …); the arguments of a function are `I<Function>Args`, those of the resources' `create` and `update` named after the operation (`CreateCustomerServiceInput` → `ICreateCustomerServiceArgs`, `UpdateNotificationInput` → `IUpdateNotificationArgs`, …); arguments several functions share have names of their own (`PageSizeInput` → `IPageSize`, `ReceiverOptions` → `IReceiver`). The types of the OpenAPI document are conditional types over `components`, and aliases of other interfaces are interfaces extending them. Constants are in UPPER_SNAKE_CASE. The React entry and the generated types are unchanged. The boolean attributes of the API (`enabled`, `read`, `includeSubteams`) follow with the API. The other packages and the host follow the renames.

## 0.22.0

### Minor Changes

- 540eefb: `startMailpit` takes a `name` on the run's network and `refusesRecipients`, which makes Mailpit answer every recipient with `550` (its chaos triggers), as a mail server that does not know the address.

### Patch Changes

- 981731b: Breaking for `@fundusstack/api-client`: names and types follow 07 Code style § 7.6 and § 7.7. Every exported interface is named `I<Name>` (`IApiError`, `IJsonApiClient`, `IListOperations`, `IResourcePage`, …); `JsonApiClientInput` is `ICreateJsonApiClientArgs`; what every request or list takes has a name of its own: `RequestOptions` → `IRequestSettings`, `ListInput` → `IListSelection`, `SortedListInput` → `ISortedListSelection`; `FetchFunction` is an interface with a call signature. The other packages and the host follow the renames.

## 0.21.1

### Patch Changes

- 5f2ea7a: The trace id is the only correlation id (policy § 10.7 (5)). Breaking: no service of the stack reads or returns `X-Request-Id` anymore, and no log entry carries `requestId`.

  - `@fundusstack/server`: `RequestFields.requestId` is removed; the request logger carries `traceId` and `spanId`. `createRequestFieldsMiddleware` and `createErrorHandler` return only `traceresponse`. Quote its trace id instead of the request id.
  - `@fundusstack/module-sdk`: `createPlatformFetch` sends only `traceparent`; its option `requestId` is removed.
  - `service-gateway` and `service-platform` neither set `x-request-id` on a forwarded request nor hold it back on the way out; a client's `X-Request-Id` passes like any other header.
  - `@fundusstack/testing`: `proxyToProduct` no longer sends `x-request-id`.

## 0.21.0

### Minor Changes

- 061b7e2: `startOtelCollector` starts the OpenTelemetry Collector (policy 06 § 6.3 (9)) with an OTLP/HTTP receiver, optionally on the run's network, and keeps the spans and metric data points a service exports (`spans()`, `metricPoints()`, `clear()`), read from the collector's file exporter on stdout. `containerImages` pins the collector image and the Node.js image for servers of a test's own.

### Patch Changes

- 7c2402b: Breaking for `@fundusstack/server`: names and types follow 07 Code style § 7.6 and § 7.7. Every exported interface and type is named `I<Name>` (`IServerApplication`, `IJsonApiResource`, `IOperationResult`, …); the arguments of a function are `I<Function>Args` (`ListPageInput` → `IReadListPageArgs`, `TelemetryInput` → `ICreateTelemetryArgs`, …), and shared ones have names of their own (`ErrorHandlerInput` → `IErrorHandlerSettings`, `ClientAddressInput` → `IProxiedRequest`, `ListParameterInput` → `IListParameter`); function types are interfaces with a call signature. Booleans: `ServerSettings.validateResponses` → `shouldValidateResponses`, `IdempotencyRecord.withheld` → `isWithheld` (records stored before the upgrade lose the flag; they expire within a day), `allowLoopback` → `isLoopbackAllowed`, the way-out option `refusePrivateNetworks` → `shouldRefusePrivateNetworks`. Constants are in UPPER_SNAKE_CASE. `describeOperation` sets a new request state instead of changing it. The other packages and both services follow the renames.

## 0.20.0

### Minor Changes

- 9c5de47: `findScenarioTagProblems` compares the tags of a service's scenarios with its OpenAPI documents without running them (policy 06 § 6.3 (5), 04 § 4.2 (2)): every documented status of every operation needs a scenario tagged `@operation:<operationId>:<status>`, every event of `x-fundus-events` and `x-fundus-consumes` one tagged `@event:<name>`, every receiver of a third party's webhooks one tagged `@webhook:<operationId>` and every MCP tool one tagged `@mcp:<tool>`; a tag of anything else is a problem too. Tags still missing can be listed as pending with a reason, and the list may only shrink.

## 0.19.0

### Minor Changes

- 5417897: Service tests can start the service from its image, as policy 06 § 6.3 (1) asks: `buildServiceImage` builds it from its Dockerfile once per run and `removeServiceImage` removes it again, `startServiceContainer` starts it on the run's network with its files copied in and its ports published on the same host ports, and `runServiceCommand` runs a command in a container of the image. `startPostgres`, `startSpiceDb`, `startValkey`, `startMailpit` and `startVault` take a `network`, join it under their names and name that address in the endpoint (`network…`); `startPostgres` also waits until its published port answers.

## 0.18.4

### Patch Changes

- 85decc5: Breaking for `@fundusstack/authz`: names and types follow 07 Code style § 7.6 and § 7.7. Every exported interface and type is named `I<Name>` (`IRelationship`, `IConsistency`, `ISpiceDbContext`, …); the arguments of a function are `I<Function>Args` (`CheckPermissionInput` → `ICheckPermissionArgs`, `LookupResourcesInput` → `ILookupResourcesArgs`, `SchemaInput` → `IComposeSchemaArgs`, …); the shared arguments of writing and deleting are `IRelationshipWrite` and `IRelationshipDeletion`. `StoredRelationship` is gone: use `IRelationship`. `CheckPermissionResult.allowed` is `isAllowed`. The platform and `testing` follow the renames.
- 1926442: Breaking for `@fundusstack/manifest`: names and types follow 07 Code style § 7.6 and § 7.7. Every exported type is named `I<Name>` (`IFundusManifest`, `IParsedManifest`, `IManifestIssue`, `ILocalizedText`, …); `FundusManifestInput`, the manifest as a product writes it, is `IFundusManifestSource`. `IManifestNotification` and `IManifestPermission` are `z.infer` of their schemas, and the constants are in UPPER_SNAKE_CASE. `testing` and the platform follow the renames.
- Updated dependencies [85decc5]
- Updated dependencies [1926442]
  - @fundusstack/authz@0.10.0
  - @fundusstack/manifest@0.10.0

## 0.18.3

### Patch Changes

- af86488: Use the renamed types of `@fundusstack/core` (`IEventEnvelope`, `IActor`, `ILogger` and the others of 07 Code style § 7.6). No change in behaviour.
- Updated dependencies [af86488]
  - @fundusstack/core@0.10.0
  - @fundusstack/authz@0.9.3
  - @fundusstack/manifest@0.9.3

## 0.18.2

### Patch Changes

- f2f7f17: Module-level values follow 07 Code style § 7.12: sets of names are `as const` arrays, computed numbers and strings are written as their value, and what was created at import is created on first use: the private address list of webhook checks, the schemas, scenario states and claimed ports of the test helpers (the port claims are released at exit as before, now registered on the first claim). `testing` reads the environment it hands to started services in a `config/` function. The public API is unchanged.
- Updated dependencies [a2320e8]
- Updated dependencies [f2f7f17]
  - @fundusstack/authz@0.9.2
  - @fundusstack/core@0.9.1
  - @fundusstack/manifest@0.9.2

## 0.18.1

### Patch Changes

- 2fc5dd9: The source files lie in the folders of 07 Code style § 7.2 (`constants/`, `interfaces/`, `schemas/`, `services/`), and the contract features in `contract/` instead of `src/contract/features/`. The public API, the subpath `./contract/*.feature` included, is unchanged.
- 6b23679: The fake platform and its steps are split into files of one export each, none over 200 lines (07 Code style § 7.3). The public API and the behaviour are unchanged.

## 0.18.0

### Minor Changes

- d6aeead: The fake platform issues JWTs with `audience=gateway` as well, whose `aud` is then `gateway`: the JWT a service sends to the way out of `service-gateway` (policy § 9.5 (6)). Every other receiver but `platform` is still `400` `invalid_target`.
- 2147adf: Health and version follow policy 08 § 8.2 (3) and § 8.3 (1) (FUN-250). Breaking:

  - `@fundusstack/server`: `handleLiveness`, `handleReadiness` and `handleVersion` answer JSON:API (`application/vnd.api+json`) with the `ETag` of their resource: `health-checks` `live` and `ready` (`status`, `checks`) and `versions` named by the build (`name`, `version`, `apiVersions`). A failing readiness check is `503` with one error `unavailable` per failing check and every check in `meta.checks`. Serve them at `/api/<slug>/v<N>/health/live`, `…/health/ready` and `…/version`.
  - `@fundusstack/service-platform`: `GET /health/live`, `GET /health/ready` and `GET /version` moved to `/api/platform/v1/health/live`, `/api/platform/v1/health/ready` and `/api/platform/v1/version`; the image's health check and the chart's probes follow.
  - `@fundusstack/service-gateway`: checks the readiness of `service-platform` at its new path; its own `/health/*` and `/version` answer JSON:API.
  - `@fundusstack/testing`: the contract feature `system` calls `getLiveness`, `getReadiness` and `getVersion` by `operationId` (step `the contract tests call {string}`, replacing `the contract tests send {word} {string}`) and expects JSON:API; `startServiceProcess` takes `livenessPath` (`/health/live` when absent).
  - `@fundusstack/platform-sdk`: the generated types name the new paths.

### Patch Changes

- Updated dependencies [a6ef331]
  - @fundusstack/manifest@0.9.1

## 0.17.4

### Patch Changes

- 7079c35: A service that `startServiceProcess` started ends by itself once the process that started it is gone. A test run that was killed left its services running, and they kept dialling the ports of the run, which `findFreePort` hands to the next run.

## 0.17.3

### Patch Changes

- Updated dependencies [ee3ace6]
- Updated dependencies [ee3ace6]
- Updated dependencies [ee3ace6]
  - @fundusstack/authz@0.9.0
  - @fundusstack/core@0.9.0
  - @fundusstack/manifest@0.9.0

## 0.17.2

### Patch Changes

- Updated dependencies [c489658]
  - @fundusstack/authz@0.8.0

## 0.17.1

### Patch Changes

- Updated dependencies [e8f2978]
  - @fundusstack/authz@0.7.0

## 0.17.0

### Minor Changes

- 3f413c3: **Breaking:** the fake platform answers `401` to the JWT a product received and sends on, as the platform does
  (`FUN-190`). Exchange it first (`token-exchange`, which the fake platform offers).

### Patch Changes

- Updated dependencies [4b1a73e]
  - @fundusstack/core@0.8.0
  - @fundusstack/authz@0.6.2
  - @fundusstack/manifest@0.8.3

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

## 0.15.0

### Minor Changes

- 7b44bec: `saveOpenApiDocument` takes an optional `path` and `host`, for a service behind a gateway that serves only the addresses
  of the installation (`FUN-168`).

### Patch Changes

- Updated dependencies [0021684]
  - @fundusstack/core@0.7.0
  - @fundusstack/authz@0.6.1
  - @fundusstack/manifest@0.8.2

## 0.14.1

### Patch Changes

- Updated dependencies [b3c8393]
  - @fundusstack/authz@0.6.0

## 0.14.0

### Minor Changes

- ce624fb: The fake platform accepts the `traceparent` of an event at `POST /events`, like the platform, and keeps it beside the
  event's content.

### Patch Changes

- Updated dependencies [70a6a04]
  - @fundusstack/core@0.6.0
  - @fundusstack/authz@0.5.1
  - @fundusstack/manifest@0.8.1

## 0.13.1

### Patch Changes

- Updated dependencies [a32b274]
  - @fundusstack/manifest@0.8.0

## 0.13.0

### Minor Changes

- b08df74: **Breaking:** `checkApiCoverage` and `checkContractCoverage` no longer print their report. They
  return a `CoverageGate`, `{ passed, report }`, and the caller prints the report (policy § 7.14 (3)):

  ```ts
  const gate = checkContractCoverage({ coverageDirectory });
  console.log(gate.report);
  if (!gate.passed) process.exitCode = 1;
  ```

  When the contract steps cannot read the outbox, they log the reason to the scenario with Cucumber's
  `log` instead of `console.warn`.

### Patch Changes

- 07ae1cf: `findFreePort` hands out ports from 20000 to 32767, below the ephemeral ranges of Linux and macOS, and claims each for
  the process in a file under the temporary folder, so neither the operating system (for a `listen(0)`, a connection or a
  published container port) nor another call or test process gets the port before the caller binds it. A port it returned
  from the ephemeral range could go to another server first, which then answered the caller's requests.
- Updated dependencies [3524bd3]
  - @fundusstack/core@0.5.1

## 0.12.0

### Minor Changes

- c6095e2: The contract suite has the feature `deletion`, with the option `deletion`: a service deletes all it holds of a tenant
  when the platform asks for it, confirms it, and deletes nothing when the platform does not ask. The fake platform
  starts, confirms and finishes deletions (`startDeletion`, `deletionConfirmedAt`, `finishDeletion`).

### Patch Changes

- f4edb8d: Parallel Cucumber workers are threads of one process: each one now saves the OpenAPI document through a temporary file of its own.
- b551351: The fixtures keep their signatures and still fail by throwing. Inside the package, the fake platform's request
  handling, the OpenAPI and catalog readers and the contract helpers return an `IResult`. One answer of the fake platform
  changes: SpiceDB refusing a request (an unknown definition or permission) is now `400` `invalid_request` on every
  operation, as on the platform, also where it was `500` before.

## 0.11.1

### Patch Changes

- Updated dependencies [b54ae5d]
  - @fundusstack/manifest@0.7.0

## 0.11.0

### Minor Changes

- 3131117: `startServiceProcess` takes `isTls`: a service that serves HTTPS, for example with mutual TLS, is probed on
  `/health/live` over HTTPS.

## 0.10.0

### Minor Changes

- 15ca47c: **Breaking:** the authorisation API and `POST /events` decide by the permissions of the caller in SpiceDB, not by the
  kind of its credential.

  - `POST /authz/relationship-updates`, `DELETE /authz/relationships` and `POST /events` are only for services, with the
    service's own JWT (`client_credentials`). A person's JWT gets `403` `permission_missing`, whether a service forwards
    or exchanges it, so a product that writes relationships or delivers events with the JWT of a request must use its own.
  - `GET /authz/relationships` needs `platform.view_access` or the service's own JWT.
  - `POST /authz/evaluations` and `GET /authz/resources` answer about the caller only: a `subject` in a check or
    `filter[subject]` is `400`. Ask about a subject, also about yourself by name, with `POST /authz/subject-evaluations`
    or `GET /authz/subject-resources`. They need `platform.view_access` or a service that the tenant has enabled, so a
    disabled product can no longer ask.
  - `POST /events` refuses a caller that may not deliver events with the code `permission_missing` instead of
    `forbidden`.
  - The platform stores the permissions of services as relationships: `tenant#service@service_account:<slug>` for every
    installed product in every tenant, also in existing ones at its next start, and
    `product_namespace:<namespace>#writer@service_account:<slug>`, the namespace a service writes.
  - `@fundusstack/platform-sdk`: `authz.check`, `checkMany` and `listResources` call the new operations when a subject
    is given.
  - `@fundusstack/authz`: the base schema of `composeSchema` has `tenant#service`, the definition `product_namespace` and
    the permissions of services, and refers to `platform.view_access`, which the catalogue must contain.
  - `@fundusstack/testing`: the fake platform behaves the same way.

  `fundus-mcp-gateway`, which consumes this API as a released package, must follow these changes when it updates.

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

- b55ba67: The proxy of the fake platform checks only `<slug>.use`. It no longer reads the manifest's `apiRoutes`, which the
  manifest refuses now: a product checks any finer permission of a route itself.

### Patch Changes

- Updated dependencies [15ca47c]
- Updated dependencies [cb1fdad]
- Updated dependencies [d4d03ec]
- Updated dependencies [5a4c903]
  - @fundusstack/authz@0.5.0
  - @fundusstack/core@0.5.0
  - @fundusstack/manifest@0.6.0

## 0.9.1

### Patch Changes

- 06dcac1: Use the results that `@fundusstack/authz` and `@fundusstack/approvals` now return; the behaviour is unchanged.
- Updated dependencies [06dcac1]
- Updated dependencies [f970adb]
  - @fundusstack/authz@0.4.0
  - @fundusstack/core@0.4.0
  - @fundusstack/manifest@0.5.1

## 0.9.0

### Minor Changes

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

## 0.8.1

### Patch Changes

- 6ef9fd7: The tests mock the network with MSW and call the service process, response and fake secret provider
  helpers. The published code is unchanged.

## 0.8.0

### Minor Changes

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

- 1ae137e: **Breaking:** service accounts sign in with OAuth client credentials, and personal access tokens (`fpat_`) and API
  tokens (`fsat_`) are gone.

  - A service account is an OAuth client: its `client_id` is its ID. It authenticates at `POST /auth/oauth/token` with a
    client secret (`client_secret_basic`) or a signed assertion (`private_key_jwt`) and gets an opaque access token
    (`fcat_…`) without a refresh token, bound to the platform or to one enabled product (`audience`). Secrets and tokens
    are stored only as hashes.
  - New operations `GET`/`POST /organization/service-accounts/{id}/credentials` and
    `DELETE …/credentials/{credentialId}` (`service-account-credentials`; `platform.manage_service_accounts`) create,
    list and revoke client secrets and public keys, at most 2 open at a time (`409` `credential_limit_reached`, which
    `core` adds). A secret is returned once in `meta.secret`. Events: `platform.service_account_credential.created` and
    `.revoked`.
  - Suspending or deleting a service account, or suspending its tenant, revokes its credentials and tokens for good;
    a suspended, expired or deleted account and a revoked credential are refused in the next request. An account that
    expires has no event: its credentials are refused while it is expired, and work again if its expiry date is moved.
  - Removed: `GET`/`POST …/users/{id}/tokens`, `GET`/`POST …/service-accounts/{id}/tokens` and their `DELETE`
    operations, the table `identity_token` (migration `0023_service_account_credentials`), the permission
    `platform.create_personal_access_token` (also removed from `authz` and from the fake platform of `testing`), the
    settings `tokens.maxLifetime` and `durations.tokenActivity`, and the events `platform.token.created`.
    `platform.token.revoked` stays for OAuth tokens of users.
  - The security scheme `bearerToken` now means the access token of a service account.
  - `platform-sdk`: `serviceAccounts.tokens` and `useServiceAccountTokens` are replaced by `serviceAccounts.credentials`
    and `useServiceAccountCredentials`. `app-platform` shows client secrets instead of API tokens and no longer lists
    personal access tokens of a user.

- 8ac8d3b: **Breaking:** every service of the installation is a service account of its own, and the token endpoint accepts
  `urn:ietf:params:oauth:grant-type:token-exchange` (RFC 8693).

  - `client_credentials` gives a service a JWT for itself with `sub` and `client_id` the slug of the service, not
    `product:<slug>`. `ProductPrincipal`, `ProductCredential` and the subject `product:<slug>` are gone; the service is
    the SpiceDB subject `service_account:<slug>`, a member of every tenant that has its product enabled.
  - A new parameter `audience` (default `platform`) names the receiver of `client_credentials`: the platform or another
    service that the tenant has enabled. A product that is not enabled still gets a JWT for the platform, so that it can
    delete its data.
  - `token-exchange` takes the JWT a service received (`aud` is that service) as `subject_token` and returns a JWT of
    another service or of the platform. It keeps `sub` and `tenantId`, names the calling service in `act` and
    `client_id`, and is valid 60 seconds. A `subject_token` issued to another service, an expired one, an unknown
    receiver and an application are refused.
  - `platform.products[]` takes `jwks`, the public keys of the service for `private_key_jwt`, next to `secret`.
  - `grant_types_supported` lists `urn:ietf:params:oauth:grant-type:token-exchange`.
  - `@fundusstack/testing`: the fake platform issues `sub: <slug>` instead of `product:<slug>`.

- 061a552: **Breaking:** the contract features move from the package's `contract/`
  folder into `src/contract/features/` and are exported as
  `@fundusstack/testing/contract/<feature>.feature`. The package moves from
  `tooling/testing` to `packages/testing` in the repository; its name stays.

  Migrate a service's Cucumber configuration once, together with the move to
  `@fundusstack`: resolve the features through the package's `exports` instead
  of a path into `node_modules`, for example in `cucumber.mjs`:

  ```js
  import { fileURLToPath } from "node:url";

  const CONTRACT_FEATURES = ["authentication", "dataIsolation", "events", "manifest", "system"];

  export default {
    paths: [
      "features/**/*.feature",
      ...CONTRACT_FEATURES.map((name) =>
        fileURLToPath(import.meta.resolve(`@fundusstack/testing/contract/${name}.feature`)),
      ),
    ],
  };
  ```

  A path such as `node_modules/@fundusstack/testing/contract/system.feature`
  no longer exists.

### Patch Changes

- 4662410: The fake platform denies every permission on the product's own resources while the organisation has not enabled the product, as the platform does: `POST /authz/evaluations` answers `false` and `GET /authz/resources` lists none.
- 1dcf6ff: Every export declares its type, so the package compiles with
  `isolatedDeclarations`. The types of the exports do not change.
- 2112f86: `startValkey` now also waits until the mapped port accepts connections, so a client that connects right after it no longer gets `ECONNREFUSED`.
- Updated dependencies [a3ce32a]
- Updated dependencies [1dcf6ff]
- Updated dependencies [f1aff68]
- Updated dependencies [e1d70d0]
- Updated dependencies [8d201c2]
- Updated dependencies [bef1074]
- Updated dependencies [1ae137e]
- Updated dependencies [907cf12]
- Updated dependencies [2e4763c]
- Updated dependencies [228a1db]
  - @fundusstack/core@0.3.0
  - @fundusstack/authz@0.3.0
  - @fundusstack/manifest@0.5.0

## 0.7.0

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

- 9624b2d: `startFakeSecretProvider`: a secret provider with secrets in memory for the
  tests of a service.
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

- 2512fa7: The service manifest is served at `/.well-known/fundus-manifest` and takes the reduced format: `slug`,
  `requiredPlatformVersion`, `name`, `description`, `permissions` with `title` and `description`, `schema`,
  `notifications` with templates and `oauthResources`. A product whose manifest cannot be fetched stays in use
  with the last valid one, and the owner and the admins read why a product is off as `statusReason`.

  Breaking:

  - The contract suite of `@funduslabs/testing` requires the manifest at `/.well-known/fundus-manifest`.
  - In the types of `@funduslabs/manifest`, `id` is now `slug` and a permission's `label` is `title`;
    `manifestVersion`, `version`, `eventPrefix` and `module` are optional.

  The platform still accepts the earlier names, the earlier members and `/fundus-manifest.json`.

### Patch Changes

- e76cda0: The peer dependencies name a version range instead of `catalog:`.
- Updated dependencies [1681358]
- Updated dependencies [edb8908]
- Updated dependencies [c6b048d]
- Updated dependencies [2512fa7]
  - @funduslabs/core@0.2.0
  - @funduslabs/manifest@0.4.0
  - @funduslabs/authz@0.2.1

## 0.6.0

### Minor Changes

- 17850f6: Permission ids are `<slug>.<name>` (`mcp-gateway.use`, before `mcp_gateway.use`), and the `namespace` of a permission is the slug. SpiceDB names are unchanged (`mcp_gateway_use`); `@funduslabs/authz` translates with `spiceDbPermissionNameOf`, and stored roles and assignments are migrated. Evaluations accept ids besides SpiceDB names. New platform permissions, held by owners only until assigned: `platform.manage_modules`, `platform.develop_modules` and `platform.manage_services`.
- 87950ac: Products are enabled per tenant instead of licensed. A product is either enabled for a tenant or not, without plans, trials, limits or end dates; a product that is not enabled answers `404` (exactly like one that does not exist) and none of its permissions is granted, also to the owner and to other services.

  - `service-platform`: the table `registry_enabled_product` replaces `registry_license` (a migration turns every license that gives access into an enabled product and drops the rest). A platform without `platform.operators` enables every installed product for every tenant at each start (`product.enabled`). The endpoints `/organization/licenses` and `/tenants/{id}/licenses`, the license sweeper with its policy and the nine `license.*` events are gone; so are `platform.licensing`, `platform.durations.licenseSweep` and `plans` and `defaultPlan` of a product (a leftover key stops the start). The proxy and the module files answer `404` instead of `403 product_not_licensed`; `409 product_not_licensed` of the permission assignments is `409 product_not_enabled`. `GET /organization/products` returns `enabled` for each product, all products to the owner and the admins and only the usable ones to everybody else, with `filter[enabled]` instead of `filter[licensed]` and no `include`. A product that is not enabled still receives the platform's `user.deleted` (it keeps its data for a while) and no other event. Operators have no endpoint to enable or disable a single product until the operator endpoints are built.
  - `authz`: the SpiceDB relation `licensed_<namespace>` of `tenant` is `enabled_<namespace>`.
  - `platform-sdk`: `licenses`, `License`, `LicenseFilter`, `LicensesResource`, `useLicense` and `useLicenses` are gone, with the license operations of the generated types.
  - `testing`: the fake platform and its steps know a product that is enabled or not instead of a license (`addOrganization(enabled)`, `setProductEnabled`, `isProductEnabled`); its proxy answers `404` for a product that is not enabled.
  - `pseudonymization`: the documentation no longer names the removed license event.
  - `module-platform`: the products page shows each product as enabled or not enabled, read-only.

- 5128b5d: **Breaking:** every JWT that authenticates a call to a service is now an RFC 9068 access token.

  - The header `typ` is `at+jwt`, the claim `client_id` is required and the claim `principalType` is gone. The verifier of `@funduslabs/server` refuses the old shape, so products upgrade together with the platform.
  - A product credential is valid 60 seconds instead of 300.
  - `PlatformCaller` is `{ sub, tenantId, act?, clientId }`. `principal`, `actingClientId`, `token`, `tokenId` and `issuedAt` are gone; a product that still forwards the JWT reads it from the `Authorization` header.
  - The application of an OAuth access token is `client_id` and no longer `act`.
  - `PlatformIssuers.operatorIssuer` lets a verifier accept the JWT of an operator, which has no `tenantId`.

### Patch Changes

- Updated dependencies [17850f6]
- Updated dependencies [87950ac]
  - @funduslabs/authz@0.2.0
  - @funduslabs/manifest@0.3.1

## 0.5.2

### Patch Changes

- ac315f1: `saveOpenApiDocument` writes through a temporary file, so parallel Cucumber workers never read a half-written document.

## 0.5.1

### Patch Changes

- 22f660e: The fake platform's proxy opens a new connection to the product for every call. A kept-alive connection that the product closed while the proxy reused it failed the call with `502 bad_gateway`.
- 29e4a1d: There is no tenancy mode any more: one tenant or many is data. Every tenant stores its full address (`tenancy_tenant.host`, unique, `host` or `host:port`), and the tenant of a request is the one whose address is the `Host` header. The setting `platform.tenancy.mode` and `platform.baseUrl` are gone; `platform.operatorAddress` is the domain of its own where operators sign in and manage tenants, and `404` everywhere while it or `platform.operators` is not set; `platform.baseDomain` only completes the first part an operator enters (`POST /tenants` takes an optional `host`). The issuer of a tenant is `https://<tenant-host>/`. The migration gives existing tenants the placeholder address `<slug>.invalid`; set their real address in the database before they are served again. The server variable `baseHost` of the OpenAPI document is now `operatorHost`. The Helm chart and the Compose setup drop the mode and `baseUrl`: the chart takes `ingress.hosts` and `config.platform.operatorAddress`.

  Breaking in `@funduslabs/server`: `PlatformIssuers` is now `{ issuerOf(tenantId) }` instead of `{ mode, baseUrl }`, `PlatformJwtVerifierInput.platformUrl` is required, and the verifier accepts a token only when its `iss` is the issuer of the tenant that `tenantId` names.

  Known gaps: `@funduslabs/platform-sdk` still sends a tenant's API calls only to an issuer on the host of `platformUrl` or one subdomain below it, so a tenant at an unrelated address needs a follow-up in the SDK. The `iss` of a tenant is built with the scheme the request arrived with, as it was in `multi` mode.

- Updated dependencies [859bd0d]
  - @funduslabs/manifest@0.3.0

## 0.5.0

### Minor Changes

- b16c4f3: The fake platform refuses what the platform refuses: a wildcard (`user:*`) as a relationship's or check's `resource` or `subject`, or in `filter[subject]`, is `400` `invalid_request` with the `source` at fault. Its authorisation API also refuses undeclared query parameters, counts a repeated parameter with its last value, checks `filter[resourceType]`, `filter[type]`, `filter[permission]` and `expiresAt` against the platform's patterns, answers `415` for a body that is not `application/json`, and sends its errors as `application/json`. Its request errors use the platform's code `invalid_request` instead of `bad_request` and the HTTP reason phrase as `title`. The step `the relationship … exists` may still seed a wildcard.

## 0.4.0

### Minor Changes

- c9f7594: The fake platform reports when a license expired: `expiredAt` and `dataRetainedUntil` (equal, since the fake keeps no data after expiry) of an expired license, and `null` otherwise. `FakePlatform.licenseOf(tenantId)` returns the license as the platform reports it now (`FakeLicenseSummary`), so a product's features can build the `license.*` events the platform delivers.

## 0.3.0

### Minor Changes

- d03e65e: Add the contract test suite (ADR G-0011 §12, ADR G-0013 §3.8): Cucumber features in `contract/` (manifest and schema fragment, authentication, data isolation, events, webhooks, health, version and trace context, localization, module boundaries), their steps in `defineContractSteps`, the two-tenant probe steps and `checkContractCoverage`, which fails when an operation that addresses a tenant's resource was never probed from another tenant or an operation that declares events never wrote one to the outbox. `ApiOperation` now carries `security`, `servers` and `events`, and `resetCoverage` also removes the contract records.

## 0.2.1

### Patch Changes

- 3538908: The README lists every export of the package, its types included.
- Updated dependencies [3538908]
  - @funduslabs/authz@0.1.1
  - @funduslabs/core@0.1.1

## 0.2.0

### Minor Changes

- 0f39763: The fake platform takes a manifest of version 1 (`@funduslabs/manifest`, ADR G-0016): `apiRoutes` with the longest prefix on segment boundaries, event types checked against the manifest only (the prefix may differ from the namespace), and `400` for request paths that are not in normalized form.
- e9018e5: Add the fake platform for product features: `startFakePlatform` plays the platform as a product sees it (JWKS, product JWTs with the claims of ADR G-0012 §4, the client credentials grant, `/authz/*` on a real SpiceDB with the base schema and the product's fragment, `POST /events` recorded for `Then` steps, `GET /organization/licenses`, and the proxy for `/api/<slug>/…` with license and permission checks). `defineFakePlatformSteps` registers the generic steps (`"alice" calls GET "/me" on "notes"`, `the platform received the event …`, `SpiceDB has the relationship …`).
- 13d6446: Add `startVault`: HashiCorp Vault in dev mode (KV v2 at `secret/`, a fixed root token in the endpoint), image pinned in `containerImages.vault`.

### Patch Changes

- Updated dependencies [e63e2fd]
  - @funduslabs/manifest@0.2.0

## 0.1.0

### Minor Changes

- b170d59: Add `@funduslabs/testing`, the black-box test setup extracted from service-platform: containers, the service process, HTTP exchanges with an explicit `Host`, Mailpit, `defineResponseSteps` and the strict API coverage gate. The gate reads the contract from the running service: `saveOpenApiDocument({ port, coverageDirectory })` fetches `/_openapi.json` once the service runs and keeps it as `coverage/openapi.json`; `createApiCallRecorder` and `checkApiCoverage` take `{ coverageDirectory }` and map calls with the document's path templates (paths starting with `/_` left out, `$ref` responses resolved), and `resetCoverage` removes the recorded calls, the saved document and the V8 coverage. `HttpExchange.operation` is an `ApiOperation` (`operationId`, `method`, `path`, `responses` with self-contained JSON Schemas per media type), and the step "the response matches the documented schema" validates against the document's schema (through zod's `fromJSONSchema`).
- 4f336f1: Add the PostgreSQL helpers moved from service-platform: `startPostgres` with the service's database, owner role and application role without `BYPASSRLS`, `createServiceDatabase` for further services, `queryAsTenant`, `useDatabase` and `postgresUrl`.
