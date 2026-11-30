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
`PLATFORM_DATABASE_URL`, `PLATFORM_DATABASE_OWNER_URL`,
`SPICEDB_PRESHARED_KEY`, `PLATFORM_MFA_ENCRYPTION_KEY`,
`PLATFORM_WEBHOOK_ENCRYPTION_KEY` and `PLATFORM_SIGNING_KEY_ENCRYPTION_KEY`
(each `openssl rand -base64 32`) from the environment and sends mail to an SMTP
server on `127.0.0.1:1025` (e.g. Mailpit) and Valkey on `localhost:6379`. The service needs
PostgreSQL, SpiceDB (HTTP API) and Valkey; it starts while they are unreachable and
becomes ready once it has migrated the database, read the products'
manifests and written the composed SpiceDB schema (retried every
`durations.startRetry`).

| Endpoint                               | Answer                                                   |
| -------------------------------------- | -------------------------------------------------------- |
| `GET /health/live`                     | `200 {"status":"pass"}` while the process runs           |
| `GET /health/ready`                    | `200` when every readiness check passes, `503` otherwise |
| `GET /version`                         | name, version and API versions                           |
| `/api/platform/v1/…`, `/.well-known/…` | the operations of `openapi/v1.yaml`                      |
| `/api/<slug>/…`                        | the proxy to the product `<slug>` of `platform.products` |

## Data and isolation

ADR G-0011 §5, §7 and §8, built in `src/shared/` and used by every module.

| Topic             | Rule                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Roles             | `database.ownerUrl`: the owner role, which may create schemas in the database; it creates `platform`, runs the migrations and grants the application role `select, insert, update, delete` on its tables (not on the migration records). `database.url`: the application role, a plain login role; the service refuses a superuser, `BYPASSRLS` or a role that owns tables (readiness fails with the reason).                            |
| Migrations        | Drizzle, in `migrations/` (read from the working directory). Applied at start, forward only, under a PostgreSQL advisory lock, so replicas that start together apply each one once. `pnpm db:generate` writes the next one from `src/**/tables/`.                                                                                                                                                                                        |
| Tables            | In `platformSchema` (`src/shared/database/tables/`), named `<module>_<entity>`, defined in the module's `tables/`. A tenant table has `tenant_id`, keys that start with it (`primaryKey({ columns: [t.tenantId, t.id] })`, foreign keys on `(tenant_id, parent_id)`), `tenantIsolationPolicy()` and `.enableRLS()`; add `ALTER TABLE … FORCE ROW LEVEL SECURITY` to its migration by hand (Drizzle Kit does not).                        |
| Tenant work       | A service runs every state change in `withTenantTransaction(context, { tenantId, work })` (`src/shared/database/`), which sets `app.tenant_id` for the transaction. Repositories get the `TenantTransaction` and still filter by `tenantId`.                                                                                                                                                                                             |
| Outbox            | Inside the same transaction: `emitEvent(transaction, { type, actor, data })`, `enqueueRelationshipWrite(transaction, { updates })`, `enqueueRelationshipDelete(transaction, { filter })` (`src/shared/outbox/`). The dispatcher of every replica claims due messages (`FOR UPDATE SKIP LOCKED`, lease `durations.outboxLease`), retries with backoff (`durations.outboxRetry`, doubled) and sets them `dead` after `outbox.maxAttempts`. |
| SpiceDB           | `src/shared/clients/spicedb/`: `checkPermission`, `checkBulkPermissions`, `lookupResources`, `writeRelationships`, `deleteRelationships` with ZedTokens and `Consistency`. The schema (`composeSchema.ts`: base schema plus product fragments) is written at start and when manifests change.                                                                                                                                            |
| Tenant resolution | `resolveTenantMiddleware`: `<slug>.<baseDomain>` is a tenant host (`context.tenant`), `baseDomain` the base host (`tenancy.mode: multi`); in `single` mode the host of `baseUrl` is both. An operation answers only on the hosts its `servers` list; anything else is `404`.                                                                                                                                                             |

## Authorisation, events and webhooks

ADR G-0011 §7 and §8, ADR G-0012 §6 and §9.4. `organization` and
`organization/users` are the reference slice: later modules follow it.

| Topic            | Rule                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Permissions      | `src/shared/authorization/`: `assertTenantPermission(context, { permission })` for operations on the organization or a collection (`member`, `platform.manage_users`, … as `tenant#platform_manage_users`), `hasResourcePermission(context, { resource, permission })` for one resource, `lookupPermittedIds(context, { resourceType, permission })` for lists. Fully consistent until ZedTokens are stored. Operators hold nothing in a tenant.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Denied           | A missing or denied resource, and a denied operation on the organization or a collection, is `404` `not_found` (`notFoundError`). A single resource is loaded with the tenant filter first, then checked.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Lists            | `readListPage` (`src/http/jsonApi/`) parses `sort` and `page[…]` and pages with keyset cursors; the repository reads only the ids SpiceDB returned (`LookupResources`) plus the `filter[…]` conditions.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ETag             | `createResourceResult` sets the `ETag` of the whole resource, also when `fields[…]` trims the document. An update locks the row, compares `If-Match` with `computeEtag` of the mapped resource (`412`) and checks `data.id` (`assertDocumentId`, `422`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| SpiceDB schema   | `composeSchema.ts`: one permission on `tenant` per permission of the catalogue (`catalogPermissions`: the platform's and, per product with a manifest, `<namespace>.use` and the declared ones; product permissions also need `licensed_<namespace>->principal`), `role`, `user`, `service_account`, `team`, `product`, then the products' fragments. Accepting an invitation writes `user#tenant`, `user#self`, `tenant#member` (and `tenant#owner`); deactivation deletes `tenant#member`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Relationships    | A service that queued relationship changes calls `applyQueuedRelationships(context, { tenantId })` after the commit, so the next request is authorised with them; what fails stays in the outbox.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Outbox consumers | `src/outboxConsumers.ts` gives the dispatcher the modules' event consumers (run for every event, idempotent) and tasks (`enqueueTask`, retried with the outbox backoff). `user.deactivated` revokes the user's sessions (`session.revoked`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Webhooks         | `src/modules/webhooks/`: subscriptions (URL, event types `user.deactivated`/`user.*`/`*`, status, secret `whsec_…` encrypted with `platform.webhooks.encryptionKey`, returned once on create and rotate; the previous secret also signs for `durations.webhookSecretOverlap`). Every event schedules one `webhooks_delivery` per matching active subscription. The delivery worker (`startWebhookDeliveryWorker`, one per replica, beside the outbox) claims due deliveries of every tenant under the `webhook_worker` policy, attempts up to `webhooks.concurrency` at once (Standard Webhooks headers, `webhook-id` = event id, `durations.webhookTimeout`), retries after `durations.webhookRetry`·2ⁿ until `webhooks.maxAttempts` (`dead`), disables a subscription after `webhooks.disableAfterFailures` failed attempts in a row and purges deliveries older than `durations.webhookRetention`. Endpoints must be `https` (`webhooks.allowHttp`) and never reach private/loopback/link-local addresses except `webhooks.allowedPrivateAddresses` (checked at subscription for IP literals and at connection for resolved host names). |
| Realtime         | `src/shared/realtime/` + `src/modules/events/`: events with an `audience` are published to Valkey (`fundus:events:<tenantId>`, `platform.valkey.url`) by an outbox consumer; each replica subscribes once and `GET /events` streams the matching ones (`tenant`, `user`, `team` via `team#all_members`, `permission` via SpiceDB) as server-sent events, with a `: connected` comment first and `: ping` every `durations.eventStreamHeartbeat`. The channel may lose events.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |

## Products, licenses and the proxy

ADR G-0011 §3.4, §6.6, §7.2 and ADR G-0012 §4, §5, §12, built in
`src/modules/registry/`, `src/modules/events/` and `src/shared/{products,signing}/`.

| Topic             | Rule                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Registration      | `platform.products[]`: `slug`, `origin`, `secret` (client credentials), `plans` (`id`, `name`, `trialDays`, `limits`), `defaultPlan`, `rateLimits.{perTenant, perCredential}`. At start and every `durations.manifestRefresh` the registry reads `<origin>/fundus-manifest.json` (`durations.manifestTimeout`): `available`, `incompatible` (invalid, other platform major, definitions outside `<namespace>/` or without `relation tenant`) or `unreachable`. The last fitting manifest is kept in `registry_product`. |
| Licenses          | `registry_license`, one per tenant and product. Self-service `POST /organization/licenses` (`platform.manage_licenses`): `trial` with trial days, else `active`; access (`trial`, `active`, `cancelled` before `endsAt`) is `tenant#licensed_<namespace>@product:<slug>`. A trial or cancellation past its end shows `expired`. Cancelling without `endsAt` expires at once (`dataRetainedUntil` = `licensing.dataRetentionDays`).                                                                                      |
| Proxy             | `proxyMiddleware` for `/api/<slug>/…`: tenant host, session or bearer token (`401`), known product (`404`), rate limits per tenant and credential (`429`), `available` (`503`), license (`403 product_not_licensed`), `<namespace>.use` and manifest route permission (`403 permission_missing`), product JWT, `traceparent`, `X-Request-Id`, forward within `durations.proxyTimeout` (`502`, `504`).                                                                                                                   |
| Product JWT       | RS256, `iss` tenant issuer, `aud` slug, `sub`, `principalType`, `tenantId`, `jti`, 60 s. Keys in `signing_key` (private part encrypted with `platform.signingKeys.encryptionKey`), rotated every `durations.signingKeyRotation`, published twice `durations.jwksMaxAge` before signing and after (plus 5 min); `GET /auth/oauth/jwks`, found through `/.well-known/oauth-authorization-server`.                                                                                                                         |
| Product principal | `productJwt` bearer: a product credential (`POST /auth/oauth/token`, client credentials, `aud: platform`, `sub: product:<slug>`, 5 min, needs a license in any status) or the product JWT forwarded by its product (acts as the caller). Products write and delete relationships of their namespace and tenant (`PATCH`/`DELETE /authz/relationships`), read their licenses and deliver events (`POST /events`, credential only, recorded in `events_received_event`, forwarded through the outbox).                    |

## Sign-in, sessions and operators

ADR G-0012 §1 and §3, built in `src/modules/identity/` (sign-ins, sessions,
authenticator apps), `src/modules/directory/` (users, invitations) and
`src/modules/tenancy/` (tenants).

| Topic          | Rule                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Operators      | The addresses in `platform.operators`. They sign in on the base host (`principalType: operator`), always with an authenticator app (enrolled at the first sign-in), and get `fundus_operator_session` (`SameSite=Strict`). Their sign-ins, sessions and apps are stored in the partition `tenant_id = 'operators'`, which row-level security keeps apart from every tenant; their events have the `operator_` prefix.                                                                                                    |
| Tenants        | `POST /tenants` (operators) creates a tenant and an owner invitation, mailed with a link `https://<tenant-host>/invitations/accept#token=…`. Accepting it (`POST /auth/invitations/accept`) creates the user, writes `tenant#member` and `tenant#owner` to SpiceDB through the outbox, and signs the user in without an email code.                                                                                                                                                                                      |
| Sign-in        | Passwordless: a 6-digit code by mail (`scrypt`-hashed), valid `durations.signInCode`, `signIn.maxAttempts` wrong codes, `signIn.maxResends` resends every `durations.signInCodeResend`, `rateLimits.signInsPerAddress` per `durations.signInAddressWindow`. A sign-in is bound to its browser by `fundus_sign_in`; another client gets `404`. An address that cannot sign in gets the same answers.                                                                                                                      |
| MFA            | TOTP (RFC 6238, 30 s, one step of drift, no step twice) on `node:crypto`; secrets encrypted with `platform.mfa.encryptionKey` (AES-256-GCM); 10 recovery codes per app, SHA-256-hashed. Required for operators, break-glass users and tenants with `settings.security.mfaRequired`.                                                                                                                                                                                                                                      |
| Sessions       | Opaque token in `fundus_session` (`HttpOnly`, `Secure`, `SameSite=Lax`, host-only), SHA-256-hashed in `identity_session`, valid `durations.session`. A session is looked up in the tenant of the host, so a cookie of another tenant is `401`. `reauthenticate` revokes the session after `sessions.maxReauthenticationFailures` wrong codes.                                                                                                                                                                            |
| Authentication | `authenticationMiddleware` reads the `security` of the operation: public operations run without a principal; otherwise the user session or a bearer token (tenant host) or the operator session (base host) sets `context.principal`, else `401`.                                                                                                                                                                                                                                                                        |
| Tokens         | Personal access tokens (`fpat_…`, users, for themselves only) and API tokens (`fsat_…`, service accounts): 32 random bytes, SHA-256-hashed in `identity_token`, the secret only in `meta.secret` of the `201`. Optional expiry, at most `tokens.maxLifetime` when set; `lastUsedAt` every `durations.tokenActivity`. A token stops working at once when revoked or expired, or when its user is deactivated or its service account suspended, expired or deleted; the outbox then revokes it for good (`token.revoked`). |
| Rate limits    | `rateLimitMiddleware`: `rateLimits.requestsPerClient` per client address and `durations.rateLimitWindow` (`429` with `Retry-After`, `RateLimit`, `RateLimit-Policy`). The client address is the socket, or `X-Forwarded-For` behind `http.trustedProxies`. Counted in memory per replica.                                                                                                                                                                                                                                |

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
| `features/flows/`               | Behaviour across operations (routing, validation, sign-in flows, two-tenant isolation)       |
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
Tenants are created through `POST /tenants` by a harness operator that signs
in through the API once per run (and again when its session ends);
`Given an organization "acme" with the owner "alice"` also accepts the owner
invitation, so `"alice" sends …` carries her session cookie. Operators of a
scenario (`Given "olga" is signed in as an operator`) come from a pool of
addresses in the test configuration, so each signs in for the first time.
Every client of a scenario (the scenario's own "I", each principal) has its
own cookies and client address (`X-Forwarded-For`, trusted from 127.0.0.1),
so the small test rate limits apply per client. Checks the API cannot show (row-level security, keys, roles,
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

| Path                        | Contents                                                                                                                                                       |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/http/handleRequest.ts` | Request context, then middlewares in order, then the dispatcher                                                                                                |
| `src/http/middlewares/`     | Request id and trace context, access log, errors, tenant, authentication, rate limits, `Idempotency-Key`                                                       |
| `src/http/dispatcher/`      | Route matching, validation with the generated schemas (406, 404, 400, 428, 415), response writing                                                              |
| `src/http/jsonApi/`         | Documents, cursor pagination, `sort`/`filter`/`include`/`fields`, ETag, error documents                                                                        |
| `src/http/system/`          | Health and version                                                                                                                                             |
| `src/operationHandlers.ts`  | The handler of every `operationId`; operations not built yet are `notImplemented` (501)                                                                        |
| `src/config/`               | Schema and loading of the `platform` section                                                                                                                   |
| `src/modules/`              | Internal modules (`identity`, `directory`, `tenancy`, `webhooks`): `handlers/`, `services/`, `repositories/`, `mappers/`, `tables/`, `interfaces/`, `index.ts` |
| `src/outboxConsumers.ts`    | What the modules do with outbox events and tasks (session revocation, webhook deliveries)                                                                      |
| `src/shared/`               | Application and request context, stores, `authorization/`, `database/`, `outbox/`, `clients/` (spicedb, mailer), `crypto/`, `rateLimits/`, `startup/`          |
| `migrations/`               | Drizzle migrations                                                                                                                                             |
