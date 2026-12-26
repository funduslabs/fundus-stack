# @fundusstack/testing

The black-box test setup of a Fundus service
and the contract test suite every service runs.
A development package: services use it in `test/`, never in `src/`.

Its exports are fixtures for tests and fail by throwing, as a failed test
does (07 Code style § 7.10 (2)); everything they call inside the package,
the fake platform's request handling among it, returns an `IResult`.

| Export                                                         | Purpose                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `startPostgres`, `startSpiceDb`, `startValkey`, `startMailpit` | Containers with `GenericContainer`; images pinned in `CONTAINER_IMAGES`; with `network`, also on the run's network by their names (`network…` in the endpoint)                                                                                                                                                                                                                                                                                                                                         |
| `startVault`                                                   | HashiCorp Vault in dev mode (KV v2 at `secret/`, root token in the endpoint)                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `startOtelCollector`                                           | The OpenTelemetry Collector with an OTLP/HTTP receiver; `spans()` and `metricPoints()` read its file exporter on stdout as they arrive, unless `shouldKeepRecords: false`                                                                                                                                                                                                                                                                                                                              |
| `createServiceDatabase`                                        | A database with its owner role and an application role without `BYPASSRLS`                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `queryAsTenant`, `useDatabase`, `postgresUrl`                  | Queries as the application role in a tenant transaction, one-off connections, URLs                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `buildServiceImage`, `removeServiceImage`                      | The image of a service from its Dockerfile with BuildKit, once per run, and its removal afterwards (policy 06 § 6.3 (1))                                                                                                                                                                                                                                                                                                                                                                               |
| `startServiceContainer`, `networkAliasOf`                      | The service from its image on the run's network (`<name>.<domain>`), the given files copied in at the same paths, its ports published on the same host ports, its log in `<name>.log`, live on `livenessPath`; fails with the exit code and the log                                                                                                                                                                                                                                                    |
| `runServiceCommand`                                            | A command in a new container of the image on the run's network, with its exit code, stdout and stderr                                                                                                                                                                                                                                                                                                                                                                                                  |
| `findScenarioTagProblems`                                      | The tags of policy 06 § 6.3 (5) against the OpenAPI documents, without running a scenario: every documented status, event, third-party webhook and MCP tool, and no tag of anything else                                                                                                                                                                                                                                                                                                               |
| `startServiceProcess`, `stopProcess`                           | The service from its build output, with V8 coverage and source maps, live on `livenessPath` (`/health/live` when absent; over HTTPS with `isTls`)                                                                                                                                                                                                                                                                                                                                                      |
| `findFreePort`                                                 | A port from 20000 to 32767, below the ephemeral ranges, claimed for this process so no other call or process gets it                                                                                                                                                                                                                                                                                                                                                                                   |
| `sendHttpRequest`                                              | A request to 127.0.0.1 with an explicit `Host` (tenant hosts without DNS)                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `interpolate`, `readJsonPointer`, `waitUntil`                  | `{name}` values, JSON pointers, waiting for asynchronous effects                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `requireLastExchange`, `listedIdsOf`, `formatExchange`         | Reading a scenario's exchanges                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `searchMails`, `readMail`, `waitForMail`, `deleteMail`         | Mailpit                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `defineResponseSteps`                                          | Registers the generic `Then` steps on responses; the world extends `IExchangeWorld`, whose `recordExchange` adds to `exchanges`                                                                                                                                                                                                                                                                                                                                                                        |
| `startFakePlatform`                                            | The platform as a product sees it, for a product's features (see below)                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `startFakeSecretSource`                                        | A secret source with fixed secrets in memory, by tenant and full path (contract `secretSource.v1.json` of `@fundusstack/server-sdk/secrets`), also a reference for building one: `url`, the `resolutions` it served, `setSecret`, `removeSecret`, `setAvailable`, `stop`. The bearer token must be a JWT with `aud` its `url` (or the `url` it is started with, when another server passes requests on), a `tenantId` and an `exp` at most 60 s ahead (`401` otherwise); its signature is not verified |
| `defineFakePlatformSteps`                                      | Generic steps against the fake platform; the world extends `IFakePlatformWorld`                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `saveOpenApiDocument`                                          | Saves the running service's `/_openapi.json` (or `path` at `host`) to `coverage/openapi.json` for the gate                                                                                                                                                                                                                                                                                                                                                                                             |
| `createApiCallRecorder`                                        | Records every response as operation and status for the gate                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `checkApiCoverage`, `resetCoverage`                            | The API coverage gate: every documented status of every operation, or the run fails                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `defineContractSteps`                                          | The steps of the contract test suite (`./contract/*.feature`) and the two-tenant probes                                                                                                                                                                                                                                                                                                                                                                                                                |
| `defineDatabaseContractSteps`                                  | The steps of the contract features that read the database, `dataIsolation` and `deletion`, for the database tests (`test:database`)                                                                                                                                                                                                                                                                                                                                                                    |
| `checkContractCoverage`                                        | The contract gate: every tenant resource operation probed from another tenant                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `toReceivedResponse`                                           | A `node:http` response and its body as the `IReceivedResponse` the steps assert on                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Types                                                          | `IExchangeWorld`, `IFakePlatformWorld`, `IFakePlatform`, `IHttpExchange`, `IReceivedResponse`, `IServiceProcess`, `IServiceDatabase`, `IContractSteps`, `IContractService`, `IContractDatabase`, `IContractCoverage`, endpoints of the containers, inputs and results                                                                                                                                                                                                                                  |

`@cucumber/cucumber` is a peer dependency, so the steps register with the
service's Cucumber.

## PostgreSQL

`startPostgres({ database })` starts PostgreSQL on a tmpfs and creates the
service's database with the two roles an operator creates for it: the owner `<database>_owner`, which may create schemas in
the database and migrates, and the application role `<database>_app`, a
plain login role without `BYPASSRLS` that the service serves with. The
service creates its schema, migrates and grants the application role its
rights itself. `createServiceDatabase({ url, database })` creates the same
for another service in the running container, e.g. a product next to the
platform.

`queryAsTenant({ url, tenantId }, work)` runs `work` as the application
role in a transaction with `app.tenant_id` set, the way a service's tenant
transaction does, to check what row-level security lets through.

The tests that need Docker (`test/*.containers.test.ts`) run with
`pnpm test:features`, not with `pnpm test`.

## API coverage gate

The gate reads the contract from the service under test,
never from its `src/`:

1. Once the service runs, before the first request, the run calls
   `saveOpenApiDocument({ port, coverageDirectory })`: it fetches
   `/_openapi.json` and keeps it as `openapi.json` in the coverage folder.
   A service behind a gateway that serves only its addresses names the
   document's `path` and a `host` the gateway serves.
2. The step layer passes every response to the recorder of
   `createApiCallRecorder({ coverageDirectory })`. It maps the request to an
   operation of that document (same method, path matching the template;
   `{name}` is one segment, a trailing `{…Path}` the rest of the path) and
   appends operation and status to `api/calls-<pid>.ndjson`.
3. After Cucumber, `checkApiCoverage({ coverageDirectory })` compares the
   recorded statuses with the documented responses, writes
   `api-coverage.json` and returns a `ICoverageGate`: the report to print,
   and `passed: false` when a documented status was not hit or the run
   saved no document.

Paths starting with `/_` (Nitro's own and component carriers) are not
operations; every other path is, and one without `operationId` fails.
`$ref` responses are
resolved, and a reference the document cannot resolve fails. `default` and
ranges such as `4XX` are not counted. `resetCoverage` removes the calls,
the saved document and the V8 coverage of earlier runs.

The exchange of a matched request carries its `IApiOperation`, whose
`responses` hold each body's JSON Schema made self-contained
(`#/components/schemas/X` becomes `#/$defs/X`, a reference into a shared
schema such as `X/properties/actor` gets a definition of its own) and
`oneOf` checked as `anyOf`, like the service's `z.union`. The step `the response
matches the documented schema` turns it into a zod schema
(`z.fromJSONSchema`) for the response's media type and validates the body.

## Fake platform

A product's features run against `startFakePlatform`, not the real
platform: for a product the platform is another party, and the fake keeps
the suite fast and independent of platform changes (the real
`fundus-platform` image is for end-to-end and benchmark runs). It is an
HTTP server on 127.0.0.1 with one issuer, `<url>/`, shared by all the
organisations of a run: its URL
is the product's `platformUrl`, and the product verifies with
`createPlatformJwtVerifier`, whose `issuers.issuerOf` returns that issuer for every
`tenantId`. Products must keep organisations apart by `tenantId`. It serves what a product uses:

| Endpoint                                                  | Behaviour                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /api/platform/v1/auth/oauth/jwks`                    | One RS256 key                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `POST /api/platform/v1/auth/oauth/token`                  | `client_secret_basic` with slug and secret. Client credentials: `resource=urn:fundus:tenant:<id>`, only for an organisation that has enabled the product or has a deletion it must confirm (`400 invalid_target` otherwise), `sub` the product. Token exchange: a product JWT the product received as `subject_token` (`400 invalid_grant` otherwise), `sub` the caller and `act` the product. `audience` only `platform` (the default) or `gateway`, for the way out (`400 invalid_target` otherwise); a 60-second JWT (`aud` the audience, `typ: at+jwt`)                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `/api/platform/v1/authz/*`                                | Evaluations, resources, both also about other subjects, relationships and relationship updates (JSON:API) on a real SpiceDB with the base schema (`composeSchema`) and the manifest's fragment; permissions, tenant and namespace rules as on the platform, and no permission on the product's own resources while the organisation has not enabled it                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `POST /api/platform/v1/events`                            | The product's own JWT only (`403 permission_missing`); `Idempotency-Key` required (`400`), no `id` in the request; type starting with the product's slug (`422`); assigns the id; `201`, `200` for a repeat of a key, `409` for other content; recorded with `tenantId` from the token                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `/api/platform/v1/deletion-confirmations`                 | The product's own JWT only (`403`); `GET /{eventType}` answers the deletion `startDeletion` started (`404` else), `POST` confirms it (`201`, `200` again, `409` when none runs)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `/api/platform/v1/organization/service-accounts`          | A caller's exchanged JWT with the permissions of the platform: `POST` (`platform.manage_service_accounts`; a user of the organisation as owner, `422` otherwise; unique name, `409 name_taken`; `201` with `ETag`), `GET /{id}` (`platform.view_directory`), `DELETE /{id}` (`If-Match`, `428`/`412`; its secrets and tokens stop working), `POST /{id}/relationships/permissions` (`platform.manage_access` and every permission given, `403 permission_not_held`; a product permission needs the product enabled, `409 product_not_enabled`; `204`), `POST /{id}/service-account-credentials` (a `secret` only, returned once in `meta.credential`; at most two open, `409 credential_limit_reached`) and `DELETE /{id}/service-account-credentials/{credentialId}` (revokes its tokens too); `404` for an account of another organisation. The account signs in at the token endpoint with its id and a secret (`client_credentials`) and gets an opaque token the proxy accepts |
| `GET /api/platform/v1/organization/certificate-authority` | `platform.view_directory`: the certificate of the organisation's own authority (ECDSA P-256, created at the first read, the same until `reset`); `certificateAuthorityOf` gives it with its key                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `GET /api/platform/v1/organization/demo-mode`             | `self`: whether the features of `demoFeatures` are off, as `setDemoMode({ tenantId, mode })` says: `inactive` by default, `active` in a demo, `unknown` answers `503`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `/api/<slug>/…`                                           | The proxy: a principal's token (`401`), the product enabled for the organisation (`404`, as for a product that does not exist), `<slug>.use` (`403 permission_missing`; finer permissions the product checks itself); a non-normalized path is `400`, then the product below the slug with a fresh product JWT                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |

The product JWT carries exactly the claims of policy § 9.6 (`iss`, `aud`,
`sub`, `tenantId`, `client_id`, `jti`, `iat`, `exp` 60 seconds later) with
`typ: at+jwt`. Calls for the caller exchange it for a JWT of the platform;
calls in the background use the product's own JWT, as with the real
platform (`createServiceCredentials` of `@fundusstack/platform-sdk`).

```ts
const fakePlatform = await startFakePlatform({ manifest, clientSecret });
const port = await findFreePort();
fakePlatform.setProductUrl(`http://127.0.0.1:${port}`);
await startServiceProcess({ port, environment: { PLATFORM_URL: fakePlatform.url }, … });
// per scenario
await fakePlatform.reset();
```

`startFakePlatform` starts its own SpiceDB container unless given one
(`spiceDb`), validates the manifest and its fragment like the platform,
and offers `addOrganization`, `setProductEnabled`, `isProductEnabled`, `addPrincipal`,
`startDeletion`, `finishDeletion`, `deletionConfirmedAt`,
`grantPermission`, `issueAccessToken`, `writeRelationships`,
`mintProductJwt`, `receivedEvents`, `serviceAccountsOf` and
`certificateAuthorityOf` for steps of the product's own.
`reset` forgets everything and deletes every relationship.

`defineFakePlatformSteps({ recordApiCall })` registers, with `{name}`
standing for the id of a named organisation, principal or application:

```gherkin
Given the product "notes" is enabled for the organization "acme"
Given the product "notes" is not enabled for the organization "initech"
Given the product is not enabled any more for the organization "acme"
Given the product is enabled again for the organization "acme"
Given the organization "acme" is a demo
Given the platform does not say whether the organization "acme" is a demo
Given "alice" is a user of "acme"
Given "robot" is a service account of "acme"
Given "alice" holds the permission "notes.use"
Given the relationship "notes/notebook:nbk_1#tenant@tenant:{acme}" exists
When "alice" calls GET "/notebooks" on "notes"
When "alice" calls POST "/notebooks" on "notes" with:
When "alice" calls GET "/me" on "notes" through the application "claude"
Then the platform received the event "notes.notebook.created"
Then the platform received the event "notes.notebook.created" with:
Then the platform received no event "notes.notebook.deleted"
Then SpiceDB has the relationship "notes/notebook:{notebook}#owner@user:{alice}"
Then SpiceDB has no relationship "notes/notebook:{notebook}#owner@user:{erin}"
```

Pass `recordApiCall` (`createApiCallRecorder`) to feed the product's API
coverage gate; calls are recorded with the path the product receives.

As on the platform, SpiceDB decides for the `sub` of the JWT at `/authz/*`
and `/events`: only the product's own JWT writes and deletes relationships
and delivers events, and reads them or asks about other subjects (the latter
while the organisation has enabled the product). An exchanged JWT of a
user holds only what the user holds (`403` `permission_missing`
otherwise). A check whose resource or subject is outside
the token's tenant is never allowed, and listed resources are those of the
tenant. Relationship writes run one after another, so two tenants
cannot claim one resource at once, and a resource's `tenant` link is
deleted last (`409` while other relationships of it remain); both are
stricter than the platform today. Relationship writes honour `Idempotency-Key`. Reads without
`Fundus-Consistency` are fully consistent (the platform minimizes latency),
so a scenario sees what it just wrote. As on the platform, a wildcard
(`user:*`) is no object or subject reference a product may send: a
relationship's `resource` or `subject`, a check's `resource` or `subject`,
or `filter[subject]` with one is `400` `invalid_request` with the `source`
at fault (the platform writes wildcards only for its own relations; the
step `the relationship … exists` may still seed one). The authorisation
API also refuses an undeclared query parameter, takes the last value of a
repeated one, checks `filter[resourceType]`, `filter[type]`,
`filter[permission]` and `expiresAt` against the platform's patterns,
wants request bodies as `application/json` (`415`), and answers its errors
as `application/json` with the reason phrase as `title`. Errors the fake
platform answers itself carry the header `x-fundus-fake-platform-error`,
and the steps leave them out of the product's API coverage. Credentials of
an organisation removed by `reset` no longer work.

Deliberate simplifications: principals hold permissions only when granted
directly (no roles or teams), there is one
product, and the proxy has no rate limits or timeouts. `spiceDb`, when
given, must belong to the fake platform alone. The package's own test
(`test/sampleProduct.containers.test.ts`) runs a sample product, written with
`@fundusstack/platform-sdk` and `createPlatformJwtVerifier`, against it.

## Contract tests

The suite that every service runs in CI: Cucumber features in `features/contract/`, exported as
`@fundusstack/testing/contract/<feature>.feature`, the steps behind them, and a
gate after Cucumber. A service resolves the features that apply to it into its
Cucumber paths, registers the steps once and runs the gate after Cucumber:

```js
// cucumber.mjs
import { fileURLToPath } from "node:url";

const CONTRACT_FEATURES = ["authentication", "events", "manifest", "system"];

export default {
  paths: [
    "features/**/*.feature",
    ...CONTRACT_FEATURES.map((name) =>
      fileURLToPath(import.meta.resolve(`@fundusstack/testing/contract/${name}.feature`)),
    ),
  ],
};
```

`dataIsolation` and `deletion` read the service's database directly, so
they are database tests (policy 06 § 6.6), not service tests: list them in
the Cucumber configuration of `test:database` (e.g. `cucumber.database.mjs`
with the features of `test/database/`) and register their steps there with
`defineDatabaseContractSteps(options)`, next to `defineContractSteps`. The
service tests neither run them nor register their steps.

```ts
// test/steps/contractSteps.ts
defineContractSteps({
  coverageDirectory,
  recordApiCall,
  service: (world) => ({ port, host: `127.0.0.1:${port}` }),
  database: (world) => ({ url, applicationUrl, schema: "notes", globalTables: [] }),
});
// scripts/checkContractCoverage.ts, after cucumber-js
const gate = checkContractCoverage({ coverageDirectory });
console.log(gate.report);
if (!gate.passed) process.exitCode = 1;
```

| Feature          | Checks                                                                                                                                                                                                                                                                                                                                             | Option                                    |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| `manifest`       | `/.well-known/fundus-manifest` validates with `@fundusstack/platform-sdk/manifest`, names `requiredPlatformVersion`; its fragment passes `schemaFragmentProblemOf`                                                                                                                                                                                 | `manifest` (optional)                     |
| `authentication` | Every operation with a security requirement answers `401` without credentials, with a malformed token and with a JWT of an unknown key                                                                                                                                                                                                             | `service`                                 |
| `dataIsolation`  | Application role and roles granted to it: no superuser, no `BYPASSRLS`, own no table; every non-global table: `tenant_id`, forced RLS with policies that read and write only through a transaction setting, composite keys starting with and foreign keys joining on `tenant_id`; no row visible to another tenant or outside a tenant transaction | `database`                                |
| `events`         | Every operation that changes state declares `x-fundus-events` (`[]` when it changes no tenant state)                                                                                                                                                                                                                                               | —                                         |
| `webhooks`       | The service's Standard Webhooks endpoint refuses unsigned, wrongly signed and stale deliveries (`401`, nothing processed) and processes a re-signed replay once                                                                                                                                                                                    | `webhookEndpoint`                         |
| `deletion`       | When the platform asks (`platform.tenant.purge_due`, `platform.product.purge_due`), the service deletes all rows of the tenant in every tenant table and confirms; it deletes nothing for another product's event or for a product deletion that no longer runs. A tenant the platform removed already loses its data all the same                 | `deletion`, `database`, `webhookEndpoint` |
| `system`         | `getLiveness`, `getReadiness` and `getVersion` answer as documented; `traceresponse` continues the request's trace                                                                                                                                                                                                                                 | `service`                                 |
| `localization`   | Every message of the catalogs (`en.json`/`de.json` or `en/`/`de/`) exists in English and German                                                                                                                                                                                                                                                    | `messageCatalogs`                         |

Every scenario starts with `Given the service is ready for the contract
tests`, which runs the `prepare` option (e.g. creating the tenant whose
host `hostOf` names). The operations come from the `/_openapi.json` the run
saved (`saveOpenApiDocument`); the requests are recorded with
`recordApiCall` like the service's own. A service with operations that exist only at another address, such as one
inside the installation, leaves them out of `authentication` with `isServed` and calls them in a scenario of its own with
the same steps, for which `isServed` names exactly them and `send` reaches that address. With `requestHeaders`, every request carries
the headers it returns besides its own, computed for each request: a service
behind a gateway that limits requests per client address passes an
`X-Forwarded-For` of its own for each one.

**Deletion**. A service that keeps data of a tenant runs `deletion`. It
subscribes to the two events and handles them with `handleDeletionEvent` of
`@fundusstack/platform-sdk`. The option says how to create data:

```ts
defineContractSteps({
  // … coverageDirectory, service, database, webhookEndpoint
  deletion: () => ({
    platform: fakePlatform,
    createData: async (tenantId) => insertANotebookWithPages(tenantId),
    // Files, search entries: whatever lies outside the tenant tables.
    countOtherData: async (tenantId) => countFilesOf(tenantId),
  }),
});
```

The feature counts the rows of every tenant table itself, so a table the
deletion forgets fails it, as long as `createData` puts a row into it. A table
whose rows stay on purpose goes into `keptTables`.

**Two tenants**. Which resources a tenant has and how
to create them only the service knows, so its own features create two
tenants and send the requests across them, and end each probe with a step
of the package:

```gherkin
When "alice" sends GET "/api/notes/v1/notebooks/{garyNotebook}" to tenant "acme"
Then the resource of the other organization is not found
When "alice" sends GET "/api/notes/v1/notebooks" to tenant "acme"
Then the response lists nothing of the other organization
```

The first asserts `404`, the second `2xx` with an empty collection (or
`404`); both record the operation. `checkContractCoverage` fails when an
operation that addresses a tenant's resource by path was never probed: by
default every operation with a path parameter that requires credentials,
or what `isTenantResourceOperation` says.

**Events**. That an operation writes the events it declares is not read
from the outbox: the service tests touch no data store. Each declared event
needs a scenario tagged `@event:<type>` that shows it through the API, a
webhook or an internal subscriber, which `findScenarioTagProblems` checks
from the feature files.

The package's own test (`test/sampleProduct.containers.test.ts`) runs the
suite with Cucumber against the sample product (`test/sampleProduct/`, a
product with its schema `notes` under forced row-level security, an outbox,
a webhook endpoint and message catalogs) behind the fake platform, together
with the features in `test/features/` that exercise the generic and fake
platform steps. That no module reaches into another is a lint check, not a contract feature: the
oxlint rules `fundus/no-module-import` and `fundus/no-foreign-table` of the stack repository.

## Tests of this package

`pnpm test` runs the tests in `test/`. They import the package only by its name
`@fundusstack/testing`, as its consumers do, and MSW answers their requests.
