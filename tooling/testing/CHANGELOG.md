# @funduslabs/testing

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
