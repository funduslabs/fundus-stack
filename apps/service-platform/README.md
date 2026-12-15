# @fundusstack/service-platform

The platform monolith: identity, tenants, the authorisation API, the registry,
webhooks and realtime events. It is built code first on Nitro file routing:
zod schemas in the modules validate every input and give the types, each
operation is one route file, and Nitro produces the OpenAPI document from
the routes' metadata. The exported snapshot
[`openapi/v1.json`](./openapi/v1.json) is the contract.

This README describes the code as it is today. The target architecture of the
platform differs in places (among them a gateway service of its own, a module
image and a service image per product, and service accounts instead of
personal access tokens); see "Where the rules live" in `AGENTS.md`.

## Contract

Every route in `src/routes/` declares its part of the contract with
`defineRouteMeta({ openAPI: { operationId, tags, parameters, requestBody,
responses, security, "x-fundus-permission", "x-fundus-events",
"x-fundus-protocol" } })`. Nitro
reads it statically, so it holds literals only: a reference to a zod schema
or a `z.toJSONSchema()` call becomes `undefined`. The OpenAPI schemas are
therefore written by hand next to the zod schemas of the module; keep both
in step.

| Check               | What it catches                                                                                           |
| ------------------- | --------------------------------------------------------------------------------------------------------- |
| Response validation | On in the test configuration: every successful response is validated against the operation's zod schema   |
| OpenAPI snapshot    | `pnpm openapi:check` (CI) exports `/_openapi.json` to `openapi/v1.json` and fails on a diff               |
| Route metadata      | The export fails on a missing `operationId`, tag or `x-fundus-protocol` and on a duplicate `operationId`  |
| API coverage gate   | Every documented status of every operation of the running service's `/_openapi.json` is hit by a scenario |

The document is served at `/_openapi.json` (`experimental.openAPI`,
`openAPI.production: "runtime"`); statuses every operation can answer are
described once in `openAPI.meta.description` in `nitro.config.ts`. Nitro
sets the document's `servers` to one local server, but keeps the
`servers` of each operation: every route lists the hosts that serve it
(`https://{tenantHost}`, `https://{operatorHost}`), and its path in the
document is the full path (`/api/platform/v1/…`, `/.well-known/…`).
Operations without parameters get `parameters: []` from Nitro.

```bash
pnpm openapi:export    # after `pnpm build`: writes openapi/v1.json
pnpm openapi:check     # export, then fail on a diff (turbo builds first)
```

`scripts/exportOpenApi.ts` starts the built service with a configuration
whose PostgreSQL, SpiceDB and Valkey cannot be reached (the document needs
none of them), fetches `/_openapi.json` and stops it again. The snapshot
leaves out every path starting with `/_` (Nitro's `/_openapi.json` and the
component carriers); every other path is a route and must have an
`operationId` and a tag. An operation below `/.well-known/`, or one that
does not speak JSON:API, must name its protocol in `x-fundus-protocol`
(`scripts/findProtocolProblems.ts`, which lists the paths that are not
JSON:API yet: FUN-250 and FUN-251). It replaces Nitro's local server with
`https://{tenantHost}`, and sorts paths and component names; the file is
then formatted with `oxfmt`. Commit `openapi/v1.json` with every change to
route metadata: the diff is the contract change reviewers see. Nitro does
not carry the document-level `security`, `tags` (with their descriptions)
or `info.license`; every operation states its own security.

`GET /.well-known/fundus-openapi/v1` publishes the committed snapshot,
built into the service, on every host: the gateway reads from it which
operations are public and their path templates.

## Running the service

```bash
pnpm build             # Nitro build into .output/
pnpm start             # node .output/server/index.mjs; PORT (default 3000), FUNDUS_CONFIG (default ./fundus.config.yaml)
```

The `platform` section of `fundus.config.yaml` is validated at start
(`src/config/platformConfigSchema.ts`); an invalid file stops the process.
`fundus.config.yaml` in this folder is for local runs; it reads
`PLATFORM_DATABASE_URL`, `PLATFORM_DATABASE_OWNER_URL`,
`SPICEDB_PRESHARED_KEY` and `PLATFORM_MASTER_KEY_FILE` (the path of a file
with `openssl rand -base64 32`) from the environment and sends mail to an SMTP
server on `127.0.0.1:1025` (e.g. Mailpit) and Valkey on `localhost:6379`.
Stored secrets (authenticator apps, webhook secrets, private signing keys)
are envelope encrypted with `@fundusstack/secrets`, bound to their tenant and
row: a data key per tenant (one of the installation for signing keys and the
authenticator apps of operators), stored wrapped in the table `data_key`, and
a master key from `platform.keyManagement` (`type: file`, also a mounted
Kubernetes secret, or `type: transit` of OpenBao or HashiCorp Vault). After a
master key rotation the service wraps the data keys again at its start.
Unwrapped keys stay in memory for `durations.dataKeyCache`. Secrets written
before envelope encryption (with the `encryptionKeys` of `mfa`, `webhooks`
and `signingKeys`) are not read: recreate databases from that time. The service needs
PostgreSQL, SpiceDB (HTTP API) and Valkey; it starts while they are unreachable and
becomes ready once it has migrated the database, read the products'
manifests and written the composed SpiceDB schema (retried every
`durations.startRetry`).

The image `fundus-platform` ([`Dockerfile`](./Dockerfile)) is built from the
repository root and published to `ghcr.io/funduslabs/fundus-platform` for
every version of this package. It runs as uid 1000, listens on `PORT`
(3000), reads `FUNDUS_CONFIG` (`/etc/fundus/fundus.config.yaml`, mounted),
serves the build of [`app-platform`](../app-platform/README.md) from
`FUNDUS_APP_PLATFORM_DIR` (`/app/app-platform`) and checks its health
on `/health/ready`.
[`deploy/compose/`](../../deploy/compose/README.md) runs it with
PostgreSQL, SpiceDB, Valkey and Mailpit.

```bash
docker build -f apps/service-platform/Dockerfile -t fundus-platform .
```

| Endpoint                                      | Answer                                                                    |
| --------------------------------------------- | ------------------------------------------------------------------------- |
| `GET /health/live`                            | `200 {"status":"pass"}` while the process runs (`getLiveness`)            |
| `GET /health/ready`                           | `200` when every readiness check passes, `503` otherwise (`getReadiness`) |
| `GET /version`                                | name, version and API versions (`getVersion`)                             |
| `/api/platform/v1/…`, `/.well-known/…`        | the operations of the route files in `src/routes/`                        |
| `GET /_openapi.json`                          | the OpenAPI document Nitro builds from the route metadata                 |
| `/api/<slug>/…`                               | admission of a call to the product `<slug>`, for `service-gateway` only   |
| `GET /metrics` on `telemetry.prometheus.port` | Prometheus metrics, on a port of its own (off until configured)           |

Every request runs in an OpenTelemetry span named after its operation
(`@fundusstack/server`, `createTelemetry`): it continues the caller's
`traceparent`, its ids are the `traceresponse` and the `traceparent` the
gateway forwards, and its duration is recorded per operation.
`platform.telemetry.otlp` exports traces and metrics to a collector,
`platform.telemetry.prometheus` opens the Prometheus endpoint; both are off
until configured. The endpoint has its own port, so neither the routes nor
the admission serve it.

Health and version are routes like the API operations (tag `system`), but
without tenant, authentication or rate limit, on every host. The admission is
a Nitro middleware (`src/middleware/05.admission.ts`), not a route, so it is
not in the API document: it answers `service-gateway` only (below). An unknown
path is `404` `not_found`; another method of a known path is `405`
`method_not_allowed` with `Allow` (Nitro's router), both as JSON:API.

## Data and isolation

Built in `src/shared/` and used by every module.

| Topic             | Rule                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Roles             | `database.ownerUrl`: the owner role, which may create schemas in the database; it creates `platform`, runs the migrations and grants the application role `select, insert, update, delete` on its tables (not on the migration records). `database.url`: the application role, a plain login role; the service refuses a superuser, `BYPASSRLS` or a role that owns tables (readiness fails with the reason).                                                                                                                                     |
| Migrations        | Drizzle, in `migrations/` (read from the working directory). Applied at start, forward only, under a PostgreSQL advisory lock, so replicas that start together apply each one once. `pnpm db:generate` writes the next one from `src/**/tables/`.                                                                                                                                                                                                                                                                                                 |
| Tables            | In `platformSchema` (`src/shared/database/tables/`), named `<module>_<entity>`, defined in the module's `tables/`. A tenant table has `tenant_id`, keys that start with it (`primaryKey({ columns: [t.tenantId, t.id] })`, foreign keys on `(tenant_id, parent_id)`), `tenantIsolationPolicy()` and `.enableRLS()`; add `ALTER TABLE … FORCE ROW LEVEL SECURITY` to its migration by hand (Drizzle Kit does not).                                                                                                                                 |
| Tenant work       | A service runs every state change in `withTenantTransaction(context, { tenantId, work })` (`src/shared/database/`), which sets `app.tenant_id` for the transaction. Repositories get the `TenantTransaction` and still filter by `tenantId`.                                                                                                                                                                                                                                                                                                      |
| Outbox            | Inside the same transaction: `emitEvent(transaction, { type, actor, data })`, `enqueueRelationshipWrite(transaction, { updates })`, `enqueueRelationshipDelete(transaction, { filter })` (`src/shared/outbox/`, on the outbox of `@fundusstack/events-server`). The dispatcher of every replica claims due messages (`FOR UPDATE SKIP LOCKED`, lease `durations.outboxLease`), retries with backoff (`durations.outboxRetry`, doubled), sets them `dead` after `outbox.maxAttempts` and deletes processed ones after `durations.outboxRetention`. |
| SpiceDB           | `@fundusstack/authz`: `checkPermission`, `checkBulkPermissions`, `lookupResources`, `writeRelationships`, `deleteRelationships` with ZedTokens and `Consistency`. The schema (`src/shared/authorization/composeSchema.ts`: base schema plus product fragments) is written at start and when manifests change.                                                                                                                                                                                                                                     |
| Tenant resolution | `servesServers` (route middleware): the tenant whose stored `host` is the `Host` header of the request is `context.tenant`; `operatorAddress` is the operator address, which belongs to no tenant and answers only while `operators` is not empty. An operation answers only on the hosts its `servers` list (`tenantHost`, `operatorHost`); anything else is `404`.                                                                                                                                                                              |

## Authorisation, events and webhooks

`organization` and
`organization/users` are the reference slice: later modules follow it.

| Topic            | Rule                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Permissions      | `src/shared/authorization/`: `assertTenantPermission(context, { permission })` for operations on the organization or a collection (`platform.view_directory`, `platform.manage_users`, … as `tenant#platform_manage_users`), `hasResourcePermission(context, { resource, permission })` for one resource, `lookupPermittedIds(context, { resourceType, permission })` for lists. Fully consistent until ZedTokens are stored. Operators hold nothing in a tenant.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Denied           | A resource that does not exist, or one of another tenant, is `404` `not_found` (`notFoundError`). A missing permission of the operation on the organization or a collection is `403` `permission_missing` (`permissionMissingError`, `assertTenantPermission`). Every operation declares exactly one `x-fundus-permission` of the forms of policy 08 § 8.5 (3); `pnpm openapi:export` fails on any other value (`scripts/findPermissionProblems.ts`). The operations for oneself (`self`: `GET`/`POST /auth/mfa-factors`, …) take the user from the session (`ownUserIdOf`), never from the path, and accept only the session cookie. A single resource is loaded with the tenant filter first, then checked.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Lists            | `readListPage` (`@fundusstack/server`) parses `sort` and `page[…]` and pages with keyset cursors; the repository reads only the ids SpiceDB returned (`LookupResources`) plus the `filter[…]` conditions.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ETag             | `createResourceResult` sets the `ETag` of the whole resource, also when `fields[…]` trims the document. An update locks the row, compares `If-Match` with `computeEtag` of the mapped resource (`412`) and checks `data.id` (`assertDocumentId`, `422`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| SpiceDB schema   | `composeSchema.ts`: one permission on `tenant` per permission of the catalogue (`catalogPermissions`: the platform's and, per product with a manifest, `<slug>.use` and the declared ones; product permissions also need `enabled_<namespace>->principal`), `role`, `user`, `service_account`, `team`, `product`, then the products' fragments. Accepting an invitation writes `user#tenant`, `user#self`, `tenant#member` (and `tenant#owner`); deactivation deletes `tenant#member`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Relationships    | A service that queued relationship changes calls `applyQueuedRelationships(context, { tenantId })` after the commit, so the next request is authorised with them; what fails stays in the outbox.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Outbox consumers | `src/outboxConsumers.ts` gives the dispatcher the modules' event consumers (run for every event, idempotent). `platform.user.deactivated` revokes the user's sessions (`platform.session.revoked`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| Webhooks         | `src/modules/webhooks/`: subscriptions (URL, event types `platform.user.deactivated`/`platform.user.*`/`*`, status, secret `whsec_…` encrypted with the data key of the tenant, returned once on create and rotate; the previous secret also signs for `durations.webhookSecretOverlap`). Every event schedules one `webhooks_delivery` per matching active subscription. The delivery worker (`startWebhookDeliveryWorker`, one per replica, beside the outbox) claims due deliveries of every tenant under the `webhook_worker` policy, attempts up to `webhooks.concurrency` at once (Standard Webhooks headers, `webhook-id` = event id, `durations.webhookTimeout`), retries after `durations.webhookRetry`·2ⁿ until `webhooks.maxAttempts` (`dead`), disables a subscription after `webhooks.disableAfterFailures` failed attempts in a row and purges deliveries older than `durations.webhookRetention`. Endpoints must be `https` (`webhooks.allowHttp`) and never reach private/loopback/link-local addresses except `webhooks.allowedPrivateAddresses` (checked at subscription for IP literals and at connection for resolved host names).                                                                                                                                           |
| Product webhooks | `platform.products[].webhooks` lists each product's subscribers: `url` on the product's origin, `eventTypes` (`platform.user.deleted`, `platform.product.*`, `*`), `secret` (`whsec_…`, a reference such as `${env:NAME}`). `scheduleProductDeliveries` schedules one `webhooks_product_delivery` per matching subscriber when the product may receive the event: `platform.product.*` only about itself (`data.productId`); the platform's own `platform.user.deleted` also while the product is not enabled (it keeps its data, so it must hear of the deletion); any other event only while the product is enabled for the tenant; events of a product (by `source`) only while that product is enabled too, never back to the product itself. `startProductDeliveryWorker` delivers them like tenant webhooks (same settings, signed with the configured secret, `webhook-id` = event id, `dead` after `webhooks.maxAttempts`, logged as a warning; each claim has a token, so a replica whose lease ran out records nothing; only finished deliveries are purged) but directly to the product's origin, not through the proxy, so private addresses are allowed; the signature is the receiver's only authentication. A subscriber removed from the configuration gets no further attempts. |
| Realtime         | `src/shared/realtime/` + `src/modules/events/`: events with an `audience` are published to Valkey (`fundus:events:<tenantId>`, `platform.valkey.url`) by an outbox consumer; each replica subscribes once and `GET /events` streams the matching ones (`tenant`, `user`, `team` via `team#all_members`, `permission` via SpiceDB) as server-sent events, with a `: connected` comment first and `: ping` every `durations.eventStreamHeartbeat`. The channel may lose events.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Erasure          | `deleteUser` pseudonymises the user and, in the same transaction, the address of its invitations (`pseudonymiseInvitationRows`) and its sign-in data (`eraseUserIdentityData`: authenticator apps, recovery codes and sign-ins deleted; sessions without address, user agent and IP address; token names replaced). `startSessionPurgeWorker` deletes sessions and sign-ins of every tenant and of the operators once they expired `durations.sessionRetention` (30 days) ago, every `durations.sessionPurge` (1 hour), in one transaction for all of them under the `session_purge_select` and `session_purge_delete` policies, which admit reading and deleting only. A table or column that holds personal data is erased here and listed in the vault (`Data lifecycle.md`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |

## Products, enabled products and the admission of calls

Built in
`src/modules/registry/`, `src/modules/events/` and `src/shared/{products,signing}/`.

| Topic                        | Rule                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Registration                 | `platform.products[]`: `slug`, `origin`, `secret` and/or `jwks` (the secret or the public keys of the product's service account: `client_secret_basic` or `private_key_jwt` at the token endpoint; a slug is never a UUID, because it is the id of that service account), `rateLimits.{perTenant, perCredential}`, `webhooks` (see Product webhooks). A slug must not be the namespace of platform events (`user`, `product`, …). At start and every `durations.manifestRefresh` the registry reads `<origin>/.well-known/fundus-manifest`, on a `404` there the earlier `<origin>/fundus-manifest.json` (`durations.manifestTimeout`, no credentials, no redirects, JSON only, at most 256 KiB) and validates it with `@fundusstack/manifest`: `available`, `incompatible` (invalid or unknown members, too large, `requiredPlatformVersion` not satisfied, an event prefix reserved for platform events or held by a product listed earlier, a SpiceDB fragment that breaks the fragment rules: definitions outside `<namespace>/`, without `relation tenant: tenant` or with a permission that does not end with `& tenant->member`) or `unreachable` (also on a redirect). The last fitting manifest is kept in `registry_product`; a product whose manifest cannot be fetched stays `available` with it, unless the one read last was refused or the kept one no longer fits this platform. The owner and the admins read why a product is off, or runs on its last manifest, as `statusReason`. Names and descriptions in the API are the English texts.                                                                                         |
| Enabled products             | `registry_enabled_product`, one row per tenant and enabled product (no plans, trials, limits or end dates; row-level security per tenant). A product without a row is not enabled: the proxy and the module assets answer `404` like for a product that does not exist, `tenant#enabled_<namespace>@product:<slug>` is missing so SpiceDB denies every permission of the product (also to the owner and to other services), and no OAuth grant, webhook event type or permission assignment is accepted for it. A product that is not enabled for an active tenant still gets a JWT with `aud: platform` for itself (`client_credentials`), so that it can delete its data and its relationships and hand over the events it still has; it gets no JWT for another service and cannot exchange tokens. `syncEnabledProducts` runs at every start after the products and the schema are read (`enableProducts`): a platform without `platform.operators` is self-hosted and enables every installed product for every tenant (once, with `platform.product.enabled`), and every replica writes `enabled_<namespace>` of every enabled installed product and `tenant#member@service_account:<slug>`, the subject of the product's service account in that tenant, which also restores them after the schema changed. A product no longer installed keeps its row. `GET /organization/products` returns `enabled` for each product: every product to the owner and the admins (`platform.manage_organization`), only the usable ones (enabled, manifest read, `<slug>.use` held) to everybody else; organizations never enable or disable one themselves. |
| Admission                    | `admissionMiddleware` (Nitro middleware), asked by `service-gateway` for every call to a product (`/api/<slug>/…`, any method) with the request it received, without its body, and the header `X-Fundus-Admission: 1`: tenant host, session or bearer token (`401`), known product that is enabled for the tenant (`404`, the same answer for both), rate limits per tenant and credential (`429`), `available` (`503`); it answers `200` with the product's address, the path below it with the query and the product JWT, every other answer is the answer to the client. It checks no permission: the product does (policy § 9.8 (7)). The gateway refuses a path below the product that is not in normalized form (`400`), streams request and answer and sets `traceparent` and `X-Request-Id`; the platform forwards nothing to a product.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Module host                  | `hostPageMiddleware` (Nitro middleware) serves the build of `app-platform` (`FUNDUS_APP_PLATFORM_DIR`, default `./app-platform`; without its `index.html` nothing is served) on tenant origins: `GET` and `HEAD` of every path outside `/api`, `/_modules`, `/_openapi`, `/.well-known`, `/health` and `/version` answer a file of the build other than HTML (`/static/` cached for good; a missing one there is `404`) or else `index.html` with `Cache-Control: no-store` and the Content Security Policy `script-src 'self'; style-src 'self'; connect-src 'self'; frame-ancestors 'none'; …`. `GET /organization/products` gives each product the caller may use (`available`, enabled, `<slug>.use`) `module` (`fundus_<namespace>`, `/_modules/<slug>/<version>/<entry>`), the `navigation`, `commands` (of the command menu) and `slotFills` whose permission the caller holds (a fill also needs its slot offered by an `available` product in a version of its `targetVersion`, or one of the platform's slots `platform.home.widgets` with a platform version in it); `null` and empty otherwise.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Module assets                | `moduleAssetsMiddleware` (Nitro middleware) for `/_modules/<slug>/<version>/<path>`: non-normalized paths `400`, other methods than `GET`/`HEAD` `405`, tenant host (`404`), user session cookie only (`401`), the accepted version of an `available` product and only JavaScript, CSS, JSON, fonts and images (`404`), a product that is enabled for the tenant (`404`) and `<slug>.use` (`403 permission_missing`). It fetches `<origin>/module/<version>/<path>` without cookies, credentials or query, follows no redirect (`502`), passes `200`/`304`, `ETag` and `Last-Modified` only, sets the media type from the extension, `nosniff`, `Cache-Control: private, no-cache` (the browser revalidates through these checks, so revoked access is not served from its cache) and a sandboxing CSP.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| OAuth resources              | A manifest's `oauthResources` (e.g. `/mcp`, `/mcp/{virtualServer}`; a `{parameter}` is one segment of unreserved characters without a leading dot) are matched exactly by `findOAuthResource` for the Protected Resource Metadata, `resource` at `authorize` (canonical URL only) and the proxy's `401` `resource_metadata` (only on the resource itself, RFC 9728 §3.3). Tokens are bound to the product, not the path (amendment).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Product JWT                  | RS256, `typ: at+jwt` (RFC 9068), `iss` tenant issuer, `aud` slug, `sub`, `tenantId`, `client_id`, `jti`, 60 s. Keys in `signing_key` (private part encrypted with the data key of the installation), rotated every `durations.signingKeyRotation`, published twice `durations.jwksMaxAge` before signing and after (plus 5 min); `GET /auth/oauth/jwks`, found through `/.well-known/oauth-authorization-server`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Service accounts of services | Every product of `platform.products[]` is a service account of its own, `service_account:<slug>` (no row in the directory), that signs in at the token endpoint. `client_credentials` (`audience`, default `platform`, and `resource` naming the tenant) gives it a JWT for itself, `sub` and `client_id` the slug, for any known receiver that the tenant has enabled; `urn:ietf:params:oauth:grant-type:token-exchange` (RFC 8693) takes the JWT it received (`aud` its slug, signed by the platform, not expired, of the tenant) as `subject_token` and gives a JWT of another service or of the platform with the same `sub` and `tenantId`, `act.sub` the calling service and `client_id` its slug. Both last 60 s, need an active tenant (`invalid_target` otherwise) and refuse every client that is not a service of the installation: applications get `unauthorized_client`; the opaque access token for other service accounts comes with FUN-211.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Product principal            | `productJwt` bearer: the JWT of a service for itself (`aud: platform`, `sub` the slug, 60 s, needs the product enabled for the tenant, except to delete), the JWT a service got by token exchange (acts as `sub`) or, until FUN-190, the product JWT forwarded by its product (acts as the caller). Products write and delete relationships of their namespace and tenant (`POST /authz/relationship-updates`, `DELETE /authz/relationships`), deliver events (`POST /events`, only with the service's own JWT, only the event types of the accepted manifest, recorded in `events_received_event`, forwarded through the outbox).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |

## Sign-in, sessions and operators

Built in `src/modules/identity/` (sign-ins, sessions,
authenticator apps), `src/modules/directory/` (users, invitations) and
`src/modules/tenancy/` (tenants).

| Topic          | Rule                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Operators      | The addresses in `platform.operators`. They sign in on the operator address `platform.operatorAddress` (`principalType: operator`), always with an authenticator app (enrolled at the first sign-in), and get `__Host-fundus_operator_session` (`HttpOnly`, `Secure`, `SameSite=Lax`, host-only). Their sign-ins, sessions and apps are stored in the partition `tenant_id = 'operators'`, which row-level security keeps apart from every tenant; their events have the `operator_` prefix.                                                                                                                                                                                                                                              |
| Tenants        | `POST /tenants` (operators) creates a tenant and an owner invitation, mailed with a link `https://<tenant-host>/invitations/accept#token=…` (the tenant's stored `host`, which is `host` of the request or `<slug>.<baseDomain>`). Accepting it (`POST /auth/invitations/accept`) creates the user, writes `tenant#member` and `tenant#owner` to SpiceDB through the outbox, and signs the user in without an email code. `PATCH /tenants/{id}` renames, suspends or reactivates; a suspended tenant's origin answers `404` to everything (API, sign-in, proxy) and products get no credential for it. `POST /tenants/{id}/reset-owner-access` (break-glass) deletes the owner's authenticator apps and sessions, or invites a new owner. |
| Sign-in        | Passwordless: a 6-digit code by mail (`scrypt`-hashed), valid `durations.signInCode`, `signIn.maxAttempts` wrong codes, `signIn.maxResends` resends every `durations.signInCodeResend`, `rateLimits.signInsPerAddress` per `durations.signInAddressWindow`. A sign-in is bound to its browser by `fundus_sign_in`; another client gets `404`. An address that cannot sign in gets the same answers.                                                                                                                                                                                                                                                                                                                                       |
| MFA            | TOTP (RFC 6238, 30 s, one step of drift, no step twice) on `node:crypto`; secrets encrypted with the data key of the tenant, of the installation for operators (AES-256-GCM); 10 recovery codes per app, SHA-256-hashed. Required for operators, break-glass users and tenants with `settings.security.mfaRequired`. Users add, verify, list and remove their apps and recovery codes at `/auth/mfa-factors`; an admin with `platform.manage_users` lists those of a user and resets one (`/organization/users/{id}/mfa`); sign-in and MFA operations accept only the session cookie.                                                                                                                                                     |
| Sessions       | Opaque token in `__Host-fundus_session` (`HttpOnly`, `Secure`, `SameSite=Lax`, host-only), SHA-256-hashed in `identity_session`, valid `durations.session`. A session is looked up in the tenant of the host, so a cookie of another tenant is `401`. `reauthenticate` revokes the session after `sessions.maxReauthenticationFailures` wrong codes. A request with a session cookie and a method other than `GET`, `HEAD` and `OPTIONS` is `403` `forbidden` unless its `Origin` is `https://<Host>` (on a loopback name `http://<Host>` too), before it is authenticated (`originMiddleware`).                                                                                                                                          |
| Authentication | `requireAuthentication` (route middleware) takes the `security` of the operation: public operations run without a principal; otherwise the user session or a bearer token (tenant host) or the operator session (operator address) sets `context.principal`, else `401`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Tokens         | Personal access tokens (`fpat_…`, users, for themselves only) and API tokens (`fsat_…`, service accounts): 32 random bytes, SHA-256-hashed in `identity_token`, the secret only in `meta.secret` of the `201`. Optional expiry, at most `tokens.maxLifetime` when set; `lastUsedAt` every `durations.tokenActivity`. A token stops working at once when revoked or expired, or when its user is deactivated or its service account suspended, expired or deleted; the outbox then revokes it for good (`platform.token.revoked`).                                                                                                                                                                                                         |
| Rate limits    | `rateLimit` (route middleware): `rateLimits.requestsPerClient` per client address and `durations.rateLimitWindow` (`429` with `Retry-After`, `RateLimit`, `RateLimit-Policy`). The client address is the socket, or `X-Forwarded-For` behind `http.trustedProxies`. Counted in memory per replica.                                                                                                                                                                                                                                                                                                                                                                                                                                        |

## Testing

No unit tests: Cucumber features drive the built service
through its public API.

```bash
pnpm exec playwright install chromium   # once: the browser of the sign-in features
pnpm test              # turbo builds first; needs Docker (Testcontainers)
```

`pnpm test` resets `coverage/`, runs `cucumber-js`, prints the line coverage
of the service process (`c8 report`, not a gate) and runs the API coverage
gate and the contract coverage. It is part of `pnpm check` and CI; the first run pulls the container
images, later runs start in a few seconds.

| Path                            | Contents                                                                                      |
| ------------------------------- | --------------------------------------------------------------------------------------------- |
| `features/<tag>/<op>.feature`   | One feature per operation, `<tag>` its first OpenAPI tag                                      |
| `features/flows/`               | Behaviour across operations (routing, validation, sign-in flows, two-tenant isolation)        |
| `features/system/`              | Health and version (`getLiveness`, …), start, the outbox, data isolation                      |
| `test/support/`                 | `hooks.ts`, `startEnvironment.ts`, PostgreSQL, the platform's fixtures and API helpers        |
| `test/steps/{given,when,then}/` | The platform's steps; `then/responseSteps.ts` registers the generic ones of the package       |
| `test/stubs/`                   | Stub product (verifies platform JWTs against the JWKS), webhook receiver, OTLP collector      |
| `test/fixtures/sample-remote/`  | The `./routes` remote of `notes`, built with Module Federation when the run starts            |
| `test/support/browser/`         | Opens the host `app-platform` in jsdom on a tenant origin, with a principal's session         |
| `test/coverage/`                | The recorder of every response and the scripts of the API coverage gate and contract coverage |
| `test/support/contract/`        | The options of the contract test suite (`platformContractOptions.ts`)                         |

Containers (SpiceDB, Valkey, Mailpit, pinned images), the service process,
HTTP exchanges with an explicit `Host`, Mailpit, the generic response steps
and the coverage gate come from `@fundusstack/testing`.

Each Cucumber process starts PostgreSQL (with an owner and an application
role, like an operator creates them), SpiceDB (in-memory datastore),
Valkey and Mailpit with `GenericContainer`, the three stubs on 127.0.0.1, and
the service from `.output/` with a generated test `fundus.config.yaml`
(short durations, response validation on, the Prometheus endpoint on a free
port and OTLP export to the stub collector every 200 ms;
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
so the small test rate limits apply per client. The end-to-end scenarios of
the host (`features/flows/moduleHost.feature`) open the build of
`app-platform` (turbo builds it before the features) in jsdom on the
tenant origin, with `*.platform.test` resolved to 127.0.0.1 in the test
process; the stub product serves the sample remote below
`/notes/module/1.4.0/`. The sign-in, consent and invitation screens
(`features/flows/signInScreens.feature`) run in Chromium (Playwright) on
`https://<tenant>.platform.test:<port>`, because the session cookies are
`Secure`; the test answers those requests from the service over HTTP, like
a TLS-terminating proxy, and reads the codes from Mailpit. Checks the API cannot show (row-level security, keys, roles,
outbox rows, the SpiceDB schema) inspect PostgreSQL and SpiceDB from `Then`
steps; scenarios that pause a container or start extra
replicas on their own database are undone by the `After` hook. A
failed scenario prints its last exchanges and the service log.

**Parallel workers** (`cucumber.mjs`): Cucumber runs one worker per CPU
core, at most four, and each worker starts its own environment.
`CUCUMBER_PARALLEL` overrides the number.

**API coverage gate** (`test/coverage/checkApiCoverage.ts`, with
`checkApiCoverage` of `@fundusstack/testing`): once the service runs,
`startEnvironment` saves its `/_openapi.json` to `coverage/openapi.json`
(`saveOpenApiDocument`). Every response of a scenario is recorded as
method, path and status and mapped to an operation with the path
templates of that document (`test/coverage/recordApiCall.ts`); after the
run the gate compares the recorded statuses with the documented responses
of the same document (`$ref` responses resolved; paths starting with `/_`
left out). So the gate checks the build under test, not
the committed snapshot, which `pnpm openapi:check` keeps in step. Tests
import nothing from `src/`. Every documented status of every operation
must be hit, or the run fails (`default` and ranges are not
counted, there is no exception list). The report also lists statuses
received that the document does not list. `coverage/api-coverage.json` has
the details, `coverage/lines/` the line coverage report.

**Contract tests**: `cucumber.mjs` adds the contract
features of `@fundusstack/testing` that apply to the platform
(`authentication`, `dataIsolation`, `events`, `moduleBoundaries`,
`system`; the manifest, webhook-receiving and localization features are
for products), and `test/steps/contractSteps.ts` registers their steps
with `test/support/contract/platformContractOptions.ts`: tenant operations
are called on the host of a tenant the features create, the global tables
of the schema are `tenancy_tenant`, `signing_key`, `registry_product` and
the migration records. The two-tenant features in `features/flows/` end
their probes with `Then the resource of the other organization is not
found` or `Then the response lists nothing of the other organization`;
`test/coverage/checkContractCoverage.ts` fails when an operation served on
a tenant host with a path parameter (except the permission and product
catalogues and the OAuth metadata) was never probed, or when an operation
that declares `x-fundus-events` answered `2xx` but never wrote one of them
to the outbox. A new operation that changes state declares its events,
`[]` when it changes no tenant state.

## Adding an operation

The template for a new operation is
`src/routes/api/platform/v1/organization.get.ts` (`getOrganization`):

1. **Route file** at the full URL with Nitro's names:
   `src/routes/api/platform/v1/<path>.<method>.ts`, `[id]` for `{id}`,
   `index.get.ts` for a collection (`/.well-known/…` at the root). Another
   method of the path answers `405` with `Allow` on its own.
2. **zod schemas** in `src/modules/<module>/schemas/` (shared ones such as
   `idSchema` in `src/shared/schemas/`), one per file, named after the
   OpenAPI component (`OrganizationsDocument` → `organizationsDocumentSchema`)
   or the operation (`listTeamsQuerySchema`, `updateTeamPathSchema`), and
   exported from the module's `index.ts`. Query, path and header strings
   are coerced by the schema (`z.coerce.number().int()`, `z.stringbool()`).
   Types are inferred in `interfaces/` (`z.output<typeof teamsUpdateDocumentSchema>`),
   such as the handler's input `<Operation>Request`.
3. **`defineRouteMeta`**: `operationId`, `tags`, `summary`, `description`,
   `servers` (hosts only: the path is in the route), `parameters` (path
   parameters too: they replace Nitro's own), `requestBody`, `responses`,
   `security`, `x-fundus-permission`, `x-fundus-events`. Literals only: no
   identifiers, spreads, template strings, calls or negative numbers; Nitro
   drops them silently. Check the result in `/_openapi.json` of a build.
4. **Components** (`$ref: "#/components/..."`) live in the
   `$global.components` of routes in `src/routes/_openapi/` that only
   carry them and answer `404`; Nitro merges them all. Components of one
   module's operations go into `_openapi/<module>.get.ts` (zod twin in
   `src/modules/<module>/schemas/`), those of several modules and the
   security schemes into `_openapi/components.get.ts` (zod twin in
   `src/shared/schemas/`).
5. **Middleware:** `...operationMiddleware({ operationId, servers, security,
   errorFormat? })` (`servers` and `security` as in the metadata), then
   `idempotency()` for a creating `POST` with `Idempotency-Key`, and last
   `operationResponses({ "<status>": { contentType, schema, headers } })`
   with the successful responses (`406`, writing, `ETag` when `headers`
   lists it, validation in tests).
6. **Handler:** read the input with `readValidatedPath`,
   `readValidatedQuery` (`unknownParameters: "ignore"` for `oauth`/`oidc`;
   `emptyQuerySchema` for an operation without query parameters, so any
   parameter is a `400`; a repeated parameter counts with its last value),
   `readValidatedHeaders` and `readValidatedRequestBody` (`contentType`;
   `validationError: oauthValidationError` for OAuth bodies) of
   `@fundusstack/server`, take `readRequestContext(event)`, call the
   module's handler function (`(context, input: <Operation>Request)`, the
   input type in the module's `interfaces/`) and return its
   `OperationResult`.

Then write the operation's feature (`features/<tag>/<operationId>.feature`)
with a scenario for every documented status, run the whole suite, and
`pnpm openapi:export` to update the snapshot.

## Structure

Nitro file routing: `nitro.config.ts` sets `serverDir`
to `src/`, so Nitro scans `src/routes/` and `src/middleware/`. The JSON:API
layer, errors, generic middlewares (request id, access log,
`Idempotency-Key`), health and version are `@fundusstack/server`, the
SpiceDB client `@fundusstack/authz`, the outbox dispatch step, polling
workers and Standard Webhooks `@fundusstack/events-server`; the service
composes them.

Only steps that need nothing of the operation are Nitro middleware.
Tenant resolution depends on the hosts that serve the operation,
authentication on the schemes it accepts, and rate limits count API
operations only, after authentication; so they are route middleware,
which every route gets in that order from `operationMiddleware`, stated
next to its `defineRouteMeta`:

```ts
export default defineHandler({
  middleware: [
    ...operationMiddleware({
      operationId: "createTeam",
      servers: ["tenantHost"],
      security: [["sessionCookie"], ["bearerToken"], ["productJwt"]],
    }),
    idempotency(),
    operationResponses({
      "201": {
        contentType: jsonApiMediaType,
        schema: teamsDocumentSchema,
        headers: ["ETag"],
      },
    }),
  ],
  handler: async (event) => {
    const context = readRequestContext(event); // application, request fields, tenant, principal
    // …
  },
});
```

| Path                     | Contents                                                                                                                                                                                                                                                                                                 |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/routes/`            | One file per operation (`[id].patch.ts` style names only here): `defineRouteMeta` and a `defineHandler` that reads the input with the readers of `@fundusstack/server` and calls one service                                                                                                             |
| `src/middleware/`        | Nitro middleware for every request, ordered by file name: `01.requestId` (request id, trace context, logger, client address), `02.accessLog`, `03.errors` (errors to the `errorHandler`), `04.origin` (the `Origin` check of writes with a session cookie), `05.proxy` (`/api/<slug>/…` of the products) |
| `src/http/middlewares/`  | Route middleware passed to the handlers: `operationMiddleware` (operationId and error format, `servesServers` host and tenant, `requireAuthentication`, `rateLimit`), `idempotency()` and `operationResponses`; `proxyMiddleware`                                                                        |
| `src/errorHandler.ts`    | Nitro `errorHandler`: errors as JSON:API error documents, OAuth errors in their RFC format, with `X-Request-Id`                                                                                                                                                                                          |
| `src/plugin.ts`          | Creates the application context (configuration, database pool, clients, shutdown)                                                                                                                                                                                                                        |
| `src/config/`            | Schema and loading of the `platform` section                                                                                                                                                                                                                                                             |
| `src/modules/`           | Internal modules (`identity`, `directory`, `tenancy`, `access`, `registry`, `events`, `webhooks`, `operator`, `oauth`): `services/`, `repositories/`, `mappers/`, `schemas/`, `tables/`, `interfaces/`, `index.ts`                                                                                       |
| `src/outboxConsumers.ts` | What the modules do with outbox events (session revocation, webhook deliveries)                                                                                                                                                                                                                          |
| `src/shared/`            | Application and request context, stores, `authorization/`, `database/`, `outbox/`, `clients/` (mailer, valkey), `crypto/`, `rateLimits/`, `startup/`                                                                                                                                                     |
| `migrations/`            | Drizzle migrations                                                                                                                                                                                                                                                                                       |
