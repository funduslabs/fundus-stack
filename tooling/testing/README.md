# @funduslabs/testing

The black-box test setup of a Fundus service
([ADR G-0013](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0013-code-first-services.md) §3).
A development package: services use it in `test/`, never in `src/`.

| Export                                                         | Purpose                                                                                                                                                                        |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `startPostgres`, `startSpiceDb`, `startValkey`, `startMailpit` | Containers with `GenericContainer`; images pinned in `containerImages`                                                                                                         |
| `startVault`                                                   | HashiCorp Vault in dev mode (KV v2 at `secret/`, root token in the endpoint)                                                                                                   |
| `createServiceDatabase`                                        | A database with its owner role and an application role without `BYPASSRLS`                                                                                                     |
| `queryAsTenant`, `useDatabase`, `postgresUrl`                  | Queries as the application role in a tenant transaction, one-off connections, URLs                                                                                             |
| `startServiceProcess`, `stopProcess`                           | The service from its build output, with V8 coverage and source maps, live on `/health/live`                                                                                    |
| `findFreePort`                                                 | A free port on 127.0.0.1                                                                                                                                                       |
| `sendHttpRequest`                                              | A request to 127.0.0.1 with an explicit `Host` (tenant hosts without DNS)                                                                                                      |
| `interpolate`, `readJsonPointer`, `waitUntil`                  | `{name}` values, JSON pointers, waiting for asynchronous effects                                                                                                               |
| `requireLastExchange`, `listedIdsOf`, `formatExchange`         | Reading a scenario's exchanges                                                                                                                                                 |
| `searchMails`, `readMail`, `waitForMail`, `deleteMail`         | Mailpit                                                                                                                                                                        |
| `defineResponseSteps`                                          | Registers the generic `Then` steps on responses; the world extends `ExchangeWorld`                                                                                             |
| `startFakePlatform`                                            | The platform as a product sees it, for a product's features (see below)                                                                                                        |
| `defineFakePlatformSteps`                                      | Generic steps against the fake platform; the world extends `FakePlatformWorld`                                                                                                 |
| `saveOpenApiDocument`                                          | Saves the running service's `/_openapi.json` to `coverage/openapi.json` for the gate                                                                                           |
| `createApiCallRecorder`                                        | Records every response as operation and status for the gate                                                                                                                    |
| `checkApiCoverage`, `resetCoverage`                            | The API coverage gate: every documented status of every operation, or the run fails                                                                                            |
| `toReceivedResponse`                                           | A `node:http` response and its body as the `ReceivedResponse` the steps assert on                                                                                              |
| Types                                                          | `ExchangeWorld`, `FakePlatformWorld`, `FakePlatform`, `HttpExchange`, `ReceivedResponse`, `ServiceProcess`, `ServiceDatabase`, endpoints of the containers, inputs and results |

`@cucumber/cucumber` is a peer dependency, so the steps register with the
service's Cucumber.

## PostgreSQL

`startPostgres({ database })` starts PostgreSQL on a tmpfs and creates the
service's database with the two roles an operator creates for it (ADR
G-0011 §7.4.3): the owner `<database>_owner`, which may create schemas in
the database and migrates, and the application role `<database>_app`, a
plain login role without `BYPASSRLS` that the service serves with. The
service creates its schema, migrates and grants the application role its
rights itself. `createServiceDatabase({ url, database })` creates the same
for another service in the running container, e.g. a product next to the
platform.

`queryAsTenant({ url, tenantId }, work)` runs `work` as the application
role in a transaction with `app.tenant_id` set, the way a service's tenant
transaction does, to check what row-level security lets through.

The tests that need Docker (`*.containers.test.ts`) run with
`pnpm test:features`, not with `pnpm test`.

## API coverage gate

The gate (ADR G-0013 §3.4) reads the contract from the service under test,
never from its `src/`:

1. Once the service runs, before the first request, the run calls
   `saveOpenApiDocument({ port, coverageDirectory })`: it fetches
   `/_openapi.json` and keeps it as `openapi.json` in the coverage folder.
2. The step layer passes every response to the recorder of
   `createApiCallRecorder({ coverageDirectory })`. It maps the request to an
   operation of that document (same method, path matching the template;
   `{name}` is one segment, a trailing `{…Path}` the rest of the path) and
   appends operation and status to `api/calls-<pid>.ndjson`.
3. After Cucumber, `checkApiCoverage({ coverageDirectory })` compares the
   recorded statuses with the documented responses, prints the report,
   writes `api-coverage.json` and returns `false` when a documented status
   was not hit or the run saved no document.

Paths starting with `/_` (Nitro's own and component carriers) are not
operations; every other path is, and one without `operationId` fails.
`$ref` responses are
resolved, and a reference the document cannot resolve fails. `default` and
ranges such as `4XX` are not counted. `resetCoverage` removes the calls,
the saved document and the V8 coverage of earlier runs.

The exchange of a matched request carries its `ApiOperation`, whose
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
organisations of a run (unlike `single` mode, which has one tenant): its URL
is the product's `platformUrl`, and the product verifies with
`createPlatformJwtVerifier` in mode `single` on it. Products must keep
organisations apart by `tenantId`, as in `multi` mode. It serves what a product uses
(ADR G-0012):

| Endpoint                                     | Behaviour                                                                                                                                                                                                                                                             |
| -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /api/platform/v1/auth/oauth/jwks`       | One RS256 key                                                                                                                                                                                                                                                         |
| `POST /api/platform/v1/auth/oauth/token`     | Client credentials only: `client_secret_basic` with slug and secret, `resource=urn:fundus:tenant:<id>`, only for an organisation with a license in any status; a 5-minute JWT (`aud: platform`, `typ: at+jwt`)                                                        |
| `/api/platform/v1/authz/*`                   | Evaluations, resources and relationships on a real SpiceDB with the base schema (`composeSchema`) and the manifest's fragment; tenant and namespace rules as on the platform                                                                                          |
| `POST /api/platform/v1/events`               | Product credential only; type declared in the manifest (`422`); `201`, `200` for a repeat, `409` for other content; recorded with `tenantId` and `source` from the token                                                                                              |
| `GET /api/platform/v1/organization/licenses` | The organisation's license of the product                                                                                                                                                                                                                             |
| `/api/<slug>/…`                              | The proxy: a principal's token (`401`), license (`403 product_not_licensed`), `<namespace>.use` and the `apiRoutes` rule with the longest prefix (`403 permission_missing`); a non-normalized path is `400`, then the product below the slug with a fresh product JWT |

The product JWT carries exactly the claims of G-0012 §4 (`iss`, `aud`,
`sub`, `principalType`, `tenantId`, `act` for an application, `jti`, `iat`,
`exp` 60 seconds later). Calls on behalf of the caller forward it; calls in
the background use the product credential, as with the real platform.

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
and offers `addOrganization`, `setLicenseStatus`, `addPrincipal`,
`grantPermission`, `issueAccessToken`, `writeRelationships`,
`mintProductJwt` and `receivedEvents` for steps of the product's own.
`reset` forgets everything and deletes every relationship.

`defineFakePlatformSteps({ recordApiCall })` registers, with `{name}`
standing for the id of a named organisation, principal or application:

```gherkin
Given the organization "acme" holds a license of "notes"
Given the organization "globex" holds an expired license of "notes"
Given the organization "initech" holds no license of "notes"
Given the license of "acme" is now cancelled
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

As on the platform, a product JWT the product forwards to `/authz/*`
acts as the product, with its principal as the default subject; events
need the product credential. A check whose resource or subject is outside
the token's tenant is never allowed, and listed resources are those of the
tenant. Relationship writes run one after another, so two tenants
cannot claim one resource at once, and a resource's `tenant` link is
deleted last (`409` while other relationships of it remain); both are
stricter than the platform today. Relationship writes honour `Idempotency-Key`. Reads without
`Fundus-Consistency` are fully consistent (the platform minimizes latency),
so a scenario sees what it just wrote. Errors the fake
platform answers itself carry the header `x-fundus-fake-platform-error`,
and the steps leave them out of the product's API coverage. Credentials of
an organisation removed by `reset` no longer work.

Deliberate simplifications: principals hold permissions only when granted
directly (no roles or teams), licenses have one plan and no limits (a
cancelled one keeps access until `endsAt`, 30 days later), there is one
product, and the proxy has no rate limits or timeouts. `spiceDb`, when
given, must belong to the fake platform alone. The package's own feature
(`features/fakePlatform.feature`) runs a sample product, written with
`@funduslabs/platform-sdk` and `createPlatformJwtVerifier`, against it.
