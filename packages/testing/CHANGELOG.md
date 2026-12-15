# @fundusstack/testing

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
