# @fundusstack/service-platform

The platform monolith: identity, tenants, the authorisation API, the registry,
webhooks and realtime events. Its API is the hand-written OpenAPI document
[`openapi/v1.yaml`](./openapi/v1.yaml) (ADR 0010); the service is built from
it, spec first ([ADR G-0013](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0013-spec-first-services.md)).

## Generated contract

`scripts/generateContract.ts` reads the document and writes `src/generated/`:

| Path            | Contents                                                                                                  |
| --------------- | --------------------------------------------------------------------------------------------------------- |
| `schemas/`      | One zod schema per component schema, parameter set (path, query, header) and inline body or response      |
| `interfaces/`   | One `z.infer` type per schema, plus the types of the route table (`OperationDefinition`, `OperationId`)   |
| `operations.ts` | The route table: per `operationId` method, path, servers, permission, events, security, schemas, statuses |

```bash
pnpm generate          # regenerate after changing openapi/v1.yaml
pnpm generate:check    # regenerate and fail if src/generated differs from what is committed (runs in CI)
```

The generated files are committed and never edited by hand. The generator
supports only the OpenAPI and JSON Schema constructs the document uses and
fails with the location of anything else; extend it when the document needs
more.

## Running the service

```bash
pnpm build             # Nitro build into .output/
pnpm start             # node .output/server/index.mjs; PORT (default 3000), FUNDUS_CONFIG (default ./fundus.config.yaml)
```

The `platform` section of `fundus.config.yaml` is validated at start
(`src/config/platformConfigSchema.ts`); an invalid file stops the process.
`fundus.config.yaml` in this folder is for local runs; it reads
`PLATFORM_DATABASE_URL`, `PLATFORM_DATABASE_OWNER_URL` and
`SPICEDB_PRESHARED_KEY` from the environment. The service needs
PostgreSQL and SpiceDB (HTTP API); it starts while they are unreachable and
becomes ready once it has migrated the database and written the SpiceDB
schema (retried every `durations.startRetry`).

| Endpoint                               | Answer                                                   |
| -------------------------------------- | -------------------------------------------------------- |
| `GET /health/live`                     | `200 {"status":"pass"}` while the process runs           |
| `GET /health/ready`                    | `200` when every readiness check passes, `503` otherwise |
| `GET /version`                         | name, version and API versions                           |
| `/api/platform/v1/…`, `/.well-known/…` | the operations of `openapi/v1.yaml`                      |

## Data and isolation

ADR G-0011 §5, §7 and §8, built in `src/shared/` and used by every module.

| Topic             | Rule                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Roles             | `database.ownerUrl`: the owner role, which may create schemas in the database; it creates `platform`, runs the migrations and grants the application role `select, insert, update, delete` on its tables (not on the migration records). `database.url`: the application role, a plain login role; the service refuses a superuser, `BYPASSRLS` or a role that owns tables (readiness fails with the reason).                            |
| Migrations        | Drizzle, in `migrations/` (read from the working directory). Applied at start, forward only, under a PostgreSQL advisory lock, so replicas that start together apply each one once. `pnpm db:generate` writes the next one from `src/**/tables/`.                                                                                                                                                                                        |
| Tables            | In `platformSchema` (`src/shared/database/tables/`), named `<module>_<entity>`, defined in the module's `tables/`. A tenant table has `tenant_id`, keys that start with it (`primaryKey({ columns: [t.tenantId, t.id] })`, foreign keys on `(tenant_id, parent_id)`), `tenantIsolationPolicy()` and `.enableRLS()`; add `ALTER TABLE … FORCE ROW LEVEL SECURITY` to its migration by hand (Drizzle Kit does not).                        |
| Tenant work       | A service runs every state change in `withTenantTransaction(context, { tenantId, work })` (`src/shared/database/`), which sets `app.tenant_id` for the transaction. Repositories get the `TenantTransaction` and still filter by `tenantId`.                                                                                                                                                                                             |
| Outbox            | Inside the same transaction: `emitEvent(transaction, { type, actor, data })`, `enqueueRelationshipWrite(transaction, { updates })`, `enqueueRelationshipDelete(transaction, { filter })` (`src/shared/outbox/`). The dispatcher of every replica claims due messages (`FOR UPDATE SKIP LOCKED`, lease `durations.outboxLease`), retries with backoff (`durations.outboxRetry`, doubled) and sets them `dead` after `outbox.maxAttempts`. |
| SpiceDB           | `src/shared/clients/spicedb/`: `checkPermission`, `checkBulkPermissions`, `lookupResources`, `writeRelationships`, `deleteRelationships` with ZedTokens and `Consistency`. The base schema (`baseSchema.ts`) is written at start.                                                                                                                                                                                                        |
| Tenant resolution | `resolveTenantMiddleware`: `<slug>.<baseDomain>` is a tenant host (`context.tenant`), `baseDomain` the base host (`tenancy.mode: multi`); in `single` mode the host of `baseUrl` is both. An operation answers only on the hosts its `servers` list; anything else is `404`.                                                                                                                                                             |

## Testing

No unit tests (ADR G-0013 §3): Cucumber features drive the built service
through its public API.

```bash
pnpm test              # turbo builds first; needs Docker (Testcontainers)
```

`pnpm test` resets `coverage/`, runs `cucumber-js`, prints the line coverage
of the service process (`c8 report`, not a gate) and runs the API coverage
gate. It is part of `pnpm check` and CI; the first run pulls the container
images, later runs start in a few seconds.

| Path                            | Contents                                                                                     |
| ------------------------------- | -------------------------------------------------------------------------------------------- |
| `features/<tag>/<op>.feature`   | One feature per operation, `<tag>` its first OpenAPI tag                                     |
| `features/flows/`               | Behaviour across operations (routing, validation, content negotiation, sign-in flows)        |
| `features/system/`              | Health and version, outside the API document                                                 |
| `test/support/`                 | `hooks.ts`, `startEnvironment.ts`, containers, the service process, HTTP and Mailpit helpers |
| `test/steps/{given,when,then}/` | Generic steps                                                                                |
| `test/stubs/`                   | Stub product (verifies platform JWTs against the JWKS) and webhook receiver                  |
| `test/coverage/`                | Recording of every response and the API coverage gate                                        |

Each Cucumber process starts PostgreSQL (with an owner and an application
role, like an operator creates them), SpiceDB (in-memory datastore),
Valkey and Mailpit with `GenericContainer`, the two stubs on 127.0.0.1, and
the service from `.output/` with a generated test `fundus.config.yaml`
(short durations, response validation on;
`test/support/service/createTestConfig.ts`). Requests reach tenant hosts
(`<slug>.platform.test`) through the `Host` header. Every scenario gets fresh
tenants and mail addresses; the stubs are cleared before each scenario.
Until the operator API exists, `Given a tenant` inserts the tenant row
directly. Checks the API cannot show (row-level security, keys, roles,
outbox rows, the SpiceDB schema) inspect PostgreSQL and SpiceDB from `Then`
steps (ADR G-0013 §3.8); scenarios that pause a container or start extra
replicas on their own database are undone by the `After` hook. A
failed scenario prints its last exchanges and the service log.

**API coverage gate** (`test/coverage/checkApiCoverage.ts`): every response
of a scenario is recorded as operation, path template and status, and
compared with `src/generated/operations.ts`. Every documented status of
every operation must be hit (`default` and ranges are not counted). While
service-platform is being built, `pnpm test` passes `--allow-pending`: an
operation counts as built once a scenario received one of its documented
success statuses (2xx or 3xx), and from then on all its documented statuses
must be hit or the run fails; operations without a success yet are listed
as pending. The flag is removed once every operation is built, which makes
the gate the 100 % gate of ADR G-0013. The report also lists statuses
received that the document does not list. `coverage/api-coverage.json` has
the details, `coverage/lines/` the line coverage report.

## Structure

Nitro is used thinly (ADR G-0013 §2): `nitro.config.ts` registers one
catch-all handler (`src/server.ts`) and one plugin (`src/plugin.ts`) that
creates the application context. Everything else is the service's own code.

| Path                        | Contents                                                                                             |
| --------------------------- | ---------------------------------------------------------------------------------------------------- |
| `src/http/handleRequest.ts` | Request context, then middlewares in order, then the dispatcher                                      |
| `src/http/middlewares/`     | Request id and trace context, access log, errors, `Idempotency-Key`                                  |
| `src/http/dispatcher/`      | Route matching, validation with the generated schemas (406, 404, 400, 428, 415), response writing    |
| `src/http/jsonApi/`         | Documents, cursor pagination, `sort`/`filter`/`include`/`fields`, ETag, error documents              |
| `src/http/system/`          | Health and version                                                                                   |
| `src/operationHandlers.ts`  | The handler of every `operationId`; operations not built yet are `notImplemented` (501)              |
| `src/config/`               | Schema and loading of the `platform` section                                                         |
| `src/modules/`              | Internal modules (`tenancy` so far), each with `tables/`, `repositories/`, `interfaces/`, `index.ts` |
| `src/shared/`               | Application and request context, stores, `database/`, `outbox/`, `clients/spicedb/`, `startup/`      |
| `migrations/`               | Drizzle migrations                                                                                   |
