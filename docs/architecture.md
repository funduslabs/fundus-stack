# Architecture

This document describes how the platform and every Fundus product are built.
It is normative: MUST, MUST NOT, SHOULD and MAY are used as in RFC 2119. The
decisions behind it are
ADR G-0008 and
ADR G-0011.

## The idea

Fundus is a family of products that make AI usable in **large
organisations**. Architecturally, three rules shape everything:

1. **Every product works on its own.** The open-source edition is self-hosted
   and standalone, in its own repository.
2. **Together they work better.** Products share login, tenants, permissions,
   UI and an event format from this repository.
3. **Open source provides extension points, Fundus Cloud plugs in.** Cloud-only
   features are not built in public repositories (ADR G-0004).

## Repositories

(ADR G-0005, amended by
ADR G-0008)

```
fundusstack/            this repository (public): the platform and the building blocks
  apps/                 module-platform, service-platform
  packages/             production packages @funduslabs/core, auth, ui, ... (published to GitHub Packages)
  tooling/              development packages @funduslabs/tsconfig, build, testing, storybook, ...
  deploy/               compose/: the platform for local product development; charts/fundus-platform/

fundus-<slug>/          one repository per product, public or private, e.g. fundus-mcp-gateway
  apps/                 module-<slug> (frontend), service-<slug> (backend), shipped as one image
  packages/             <slug>-contracts, <slug>-sdk (published)
  deploy/               open-source bundle

fundus-cloud/           private: Fundus Cloud products, extensions, cloud deployment
```

Dependencies point one way: `fundus-cloud` → `fundus-<slug>` → `fundusstack`.
Products depend on **published** `@funduslabs/*` versions. During local
development, link a sibling checkout (`pnpm link ../fundusstack/packages/<name>`).
All repositories share the same tooling, `pnpm check`, Snyk and Renovate
(ADR G-0001, ADR G-0006). Folder layouts and names: [conventions](./conventions.md).

## Technology

| Area          | Choice                                                                                     |
| ------------- | ------------------------------------------------------------------------------------------ |
| Language      | TypeScript (strict), Node.js LTS                                                           |
| Backend       | [Nitro](https://nitro.build) with file routing (ADR G-0013), zod at every boundary         |
| Database      | PostgreSQL, Drizzle ORM and migrations                                                     |
| API           | REST under `/api/<slug>/v1/…`, zod in code, OpenAPI from Nitro route metadata (ADR G-0013) |
| Frontend      | React 19, `@funduslabs/ui`, TanStack Router, TanStack Query                                |
| Federation    | Module Federation 2.0 on Rsbuild (`@funduslabs/build` presets)                             |
| Authorisation | SpiceDB                                                                                    |
| Realtime      | Server-sent events, fanned out with Valkey pub/sub                                         |
| Webhooks      | [Standard Webhooks](https://www.standardwebhooks.com/) with `EventEnvelope` bodies         |
| Observability | OpenTelemetry, W3C trace context, Prometheus endpoint                                      |
| i18n, a11y    | i18next (English and German), WCAG 2.2 AA with axe in CI                                   |
| Testing       | Services: Cucumber and Testcontainers (ADR G-0013); libraries: Vitest; contract test suite |

A product part with hard performance needs (for example a gateway data plane)
MAY use another language through a local ADR, and MUST still implement the
contracts below.

## Runtime structure

```
            browser / machine clients
                       │  one origin per tenant
                       ▼
 ┌──────────────── fundus-platform ─────────────────┐
 │ module-platform (MF host)                        │
 │ identity · tenants · tokens · registry · proxy   │──── SpiceDB
 │ authorisation API · settings · notifications     │──── PostgreSQL
 │ event intake · webhook forwarding · realtime     │──── Valkey
 └───────────┬──────────────────────────▲───────────┘
   JWT, /api/<slug>/…                   │ POST /events (product credential)
             ▼                          │
 ┌──────── fundus-<slug> ────────┐      │
 │ MF remote + API (one image)   │──────┘
 │ own database or schema        │──── PostgreSQL
 └───────────────────────────────┘
```

- **One monolith per platform.product.** A product is one deployable that serves its
  Module Federation remote and its API from the same Nitro server, shipped as
  the image `fundus-<slug>`.
- **The platform is one monolith** with everything the platform does. There is
  no separate identity service, gateway, event hub or message broker.
- **A bundle** is the platform, PostgreSQL, SpiceDB, Valkey and one image per
  product. Every deployable MUST be stateless and run with several replicas.
- **Modular monolith.** Inside a deployable, internal modules own their tables,
  prefixed with the module name (`identity_user`), in one PostgreSQL schema,
  and use each other only through exported TypeScript APIs. Code that a
  second deployable needs becomes an `@funduslabs/*` package.
- **Data per platform.product.** A bundle uses one PostgreSQL database; each product
  has its own schema and database roles (an operator MAY give it a separate
  database). No product reads another product's tables.

## Configuration

One file, `fundus.config.yaml`, configures the whole installation. It is
mounted into every container; each deployable validates it with the schema
from `@funduslabs/config` and reads only its own section.

- Products are listed as `{ slug, origin }`. The platform derives routes and
  proxy targets from the list; nothing else can be loaded. Browsers never
  reach a product origin: the platform serves module assets itself, so the
  Content Security Policy is `script-src 'self'`.
- Webhook subscribers are listed per deployable; the platform's are listed
  per product (`webhooks` of a product).
- There is no tenancy mode. `operatorAddress` is the domain of its own where
  operators sign in; `baseDomain` only completes the first part of a tenant's
  address. Every tenant stores its full address.
- Secrets are never in the file, only referenced (`${env:NAME}` or a file path).
  Stored secrets are envelope encrypted with a data key per tenant (`@funduslabs/secrets`).

## Module Federation

- `module-platform` is the only host. It owns the router, layout, navigation,
  login screens, administration and plugin slots.
- `module-<slug>` is a remote named `fundus_<slug_snake>`, built with the
  `@funduslabs/build` preset. Its `./routes` default-exports
  `defineRoutes((parentRoute) => routes, { translations })` from
  `@funduslabs/module-sdk`; the routes are relative to `/<slug>` and load
  lazily. Loaders get the platform object from the router context.
- The product image serves the build below `/module/<version>/`; the
  platform serves it at `/_modules/<slug>/<version>/…` only to users who may
  use the product and only for the accepted version (static files, no
  credentials forwarded). Remotes are trusted code: the module rules are
  enforced by the build preset, lint and review.
- Each product serves `<origin>/.well-known/fundus-manifest` (schema in
  `@funduslabs/manifest`): `slug`, localized name and description,
  `requiredPlatformVersion`, permissions with title and description, SpiceDB
  schema fragment, notification templates and OAuth resources (paths,
  optionally with `{parameter}` segments such as `/mcp/{virtualServer}`,
  ADR 0011); unknown members are rejected. The platform still reads the
  members of the earlier format (version, event prefix, module entry,
  navigation, commands, event types, `apiRoutes`, slots) and the earlier
  path until every product and the host have moved. The platform's registry
  fetches and validates it; the browser never does. A product keeps its last
  valid manifest while it cannot be fetched.
- After login the host loads only the products that are enabled for the tenant
  and whose `<slug>.use` the user holds, registers their remotes,
  loads their `./routes`, builds the route tree and starts the router. It
  reads them from `GET /organization/products?filter[usable]=true`, which
  gives each such product its remote (`fundus_<namespace>` and the entry
  below `/_modules/`), the navigation, the commands and the slot fills the
  user may see;
  the image serves the host's build on every tenant origin
  ([`apps/module-platform`](../apps/module-platform/README.md)).
- `react`, `react-dom`, `@tanstack/react-router`, `@tanstack/react-query`,
  `@funduslabs/ui` and `@funduslabs/module-sdk` are strict singletons. A
  platform major version fixes their majors and the `usePlatform()` surface.
  `requiredPlatformVersion` is required and stays within one major (`1.x`,
  `^1.4`); a module that does not match is shown as unavailable, not loaded.
- Modules talk to the platform only through `usePlatform()` (principal, tenant,
  product, permissions, `fetch`, `useEvents`, toasts, i18n). They never touch
  cookies, tokens or browser storage and never call `window.fetch`.
- The module contract is moving to one module configuration per module
  (`defineModule` of `@funduslabs/module-sdk`): everything a module adds,
  pages and navigation included, is a plugin of an extension point
  (`defineExtensionPoint`, `definePlugin`, `usePlugin`); the host offers
  `platform.routes`, `platform.navigation.items`,
  `platform.command-menu.commands` and `platform.home.widgets` and checks
  every module in the registry of `@funduslabs/module-sdk/host`. Until the
  host loads modules that way (FUN-210), it loads `./routes` and the slots
  of the manifest below.
- UI plugins are remotes rendered into slots named `<slug>.<view>.<place>`.
  The platform's own slots (`platform.home.widgets`) are `PLATFORM_SLOTS` of
  `@funduslabs/module-sdk`; manifest navigation icons name the icon set of
  `@funduslabs/ui` (`navigationIcons`).
- The host's command menu (⌘K or Ctrl+K, `CommandMenu` of `@funduslabs/ui`)
  in the middle of the console's top bar (`AppShellTopBar`) lists every
  page of the console (the host's and every product's navigation), the
  platform's objects it finds and the platform's actions. Products add actions through `commands` of their
  manifest: a command opens a page of the product with `?action=<action>`,
  which the page answers with `useRequestedAction` of
  `@funduslabs/module-sdk`, as the host's own pages do.

## Tenancy

- Tenants are logical: shared tables with a `tenant_id` column.
- One tenant or many is data, not a mode: the same code serves a self-hosted
  installation with one tenant and Fundus Cloud with many. Operators create
  tenants at the operator address; there is no sign-up.
- Each tenant has its own origin (`acme.<base-domain>`); the platform resolves
  the tenant from the `Host` header.
- A product is either enabled for a tenant or not, without plans, trials,
  limits or end dates (`registry_enabled_product`). A platform without
  operators enables every installed product for every tenant at each start;
  a product that is not enabled answers `404` and none of its permissions is
  granted (the SpiceDB relation `tenant#enabled_<namespace>`). Tenants never
  enable or disable a product themselves. Tenant admins decide who uses an
  enabled product through its `<slug>.use` permission (ADR G-0012 §6.6).

## Identity and requests

- Login lives only in the platform: a minimal OIDC provider with passwordless
  sign-in by a one-time email code, authenticator-app MFA, invitations and
  break-glass admins (ADR G-0012). No passwords are stored. `AuthMethod`,
  `Session` and the `LoginScreen` steps follow it
  (ADR 0014). The screens are
  pages of `module-platform`: `/sign-in` (back to `returnTo`, a same-origin
  path), `/consent` of the OAuth authorization endpoint, `/invitations/accept`
  and "My applications" (`/account/applications`). Users belong to a
  tenant; email addresses are unique per tenant. Further login methods are
  connectors that register as OIDC issuers through `AuthProvider`.
- Browsers hold only an httpOnly session cookie. Machines use personal access
  tokens or service-account API tokens. Tokens MUST NOT be stored where scripts
  can read them.
- The platform is the single entry point. For `/api/<slug>/…` it resolves the
  tenant, authenticates the caller, rejects products that are not enabled or
  granted, mints a JWT (`aud` `<slug>`, `sub`, `tenantId`, principal type,
  scopes, 60 seconds), propagates `traceparent`, applies rate limits, logs the
  access and forwards the request.
- Products accept only that JWT, verified against the platform's JWKS, and are
  never reachable except through the platform.

## Authorisation and tenant isolation

SpiceDB decides who may do what; the data layer keeps tenants apart. Products
reach SpiceDB only through the platform's authorisation API, with the client
`platform.authz` of `@funduslabs/platform-sdk`; `@funduslabs/authz` is the
platform's own SpiceDB client. The platform owns the base schema (`tenant`, `user`,
`team`, `service_account`, `product`); each product ships a fragment
namespaced `<namespace>/…` (the slug in snake_case) in `<slug>-contracts`.

Every product MUST:

1. take `tenantId` only from the verified JWT;
2. query only through its own repository layer, which always adds the
   `tenant_id` filter (there is no shared database package);
3. enable row-level security with `FORCE` on every tenant table, with a
   database role that owns no tables;
4. use composite keys and foreign keys with `tenant_id`;
5. use globally unique ids for objects in SpiceDB;
6. give every SpiceDB definition `relation tenant: tenant` and end every
   permission with `& tenant->member`;
7. answer a missing or denied resource with 404;
8. filter lists with `GET /authz/resources` (few visible) or a tenant-filtered
   page plus one `POST /authz/evaluations` (many visible);
9. store the `Fundus-ZedToken` of writes, send it as `Fundus-Consistency`, and
   use full consistency for membership changes;
10. write relationships through the outbox together with the data change;
11. pass the two-tenant contract test.

## Events and webhooks

- `EventEnvelope` is the one event format: `id`, `type`, `tenantId`,
  `occurredAt`, `actor`, `data` and an optional `audience`. `data` and `actor`
  carry ids, never email addresses or names. The actor has a `type` (`user`,
  `service_account`, `operator` or `system`), an `id`, which only `system`
  lacks, and an optional `act`.
- Usage by people is pseudonymised (ADR 0013): the actor is
  `{ type: "user", id: "psn_…" }`, and neither `data`
  nor `audience` names the person. Each product keeps the encrypted mapping
  per tenant with `@funduslabs/pseudonymization`; re-identification needs a four-eyes approval, and
  `platform.user.deleted` deletes the mapping row. Administrative actions keep the
  real actor.
- Every state change writes an event, and its SpiceDB relationship changes,
  to the product's outbox in the same transaction (`defineOutbox` of
  `@funduslabs/events-server` on the product's own table). The dispatcher
  delivers the event to the platform (`POST /events` with the product
  credential), as a signed Standard Webhook to the other subscribers in
  `fundus.config.yaml`, and the relationship changes to the platform's
  authorisation API, at least once, with backoff, a dead-letter state and a
  retention period for delivered messages. Receivers deduplicate by
  `webhook-id` (the event id).
- There is no message broker. Webhooks and published SDKs are the only
  integration between deployables.
- The platform subscribes to every product. It forwards a tenant's events to
  the webhooks that tenant's admins registered; products never have tenant
  subscribers.
- Products subscribe to the platform in `fundus.config.yaml`
  (`platform.products[].webhooks`: URL, event types with wildcards, secret by
  reference), for example to `platform.user.deleted` (pseudonymise the user) and
  `platform.product.enabled` (the product was enabled for a tenant). A product
  receives the events of tenants that have it enabled, the `platform.product.*`
  events about itself only, and `platform.user.deleted` also while it is not enabled
  (it keeps its data).
- **How the platform reaches a product's receiver** (the exception to "only
  reachable through the platform", decided for FUN-37): the platform posts
  directly to the receiver URL on the product's origin from
  `fundus.config.yaml`, service to service, not through the proxy; the URL
  MUST be on that origin. The delivery carries no platform JWT: the receiver
  MUST verify the Standard Webhooks signature with
  `verifyWebhookSignature` (`@funduslabs/events-server`) before it reads the
  body (so a request through the proxy is refused like any unsigned one),
  MUST be idempotent by `webhook-id`, and MUST NOT rely on the order of
  deliveries.
- Every event type is `<slug>.<resource>.<event>` and starts with the slug
  of the service that publishes it (`platform.user.deleted`,
  `platform.product.enabled`); the platform refuses any other.
- Events with an `audience` reach matching browser sessions over SSE through
  Valkey. This channel may lose events; the UI refetches through the API.

## Layers and dependency rules

```
 fundus-<slug>/apps/*      deployables of a product: module-<slug>, service-<slug>
      │
 fundus-<slug>/packages/*  product libraries and SDKs (e.g. @funduslabs/mcp-gateway-sdk)
      │
 packages/server, db, authz, events-server, platform-sdk, api-client, approvals, module-sdk   building blocks
      │
 packages/ui               design system: components, layouts, LoginScreen
      │
 packages/auth             principals, sessions, login methods
      │
 packages/core             errors, Result, IDs, config, logging, event envelope
```

- Dependencies only point **down**. `core` depends on nothing internal.
- Products never import from another product's repository except its
  published SDK or contracts. They integrate through webhooks and SDKs.
- Anything a second product would need goes into a shared package, not into a product.

## Shared building blocks

| Package                               | Status    | What it gives every product                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ------------------------------------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@funduslabs/tsconfig`                | available | Strict TypeScript configs (development package in `tooling/`)                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `@funduslabs/core`                    | available | `FundusError`, `Result`, `createId`, `loadConfig`, `createLogger`, `EventEnvelope`                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `@funduslabs/auth`                    | available | `Principal`, `Session`, `AuthMethod`, `AuthProvider` (`definePolicy` is replaced)                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `@funduslabs/ui`                      | available | Design system: accessible components, layouts, `LoginScreen` (ADR 0007)                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `@funduslabs/config`                  | available | Loads one section of `fundus.config.yaml`: secret references, durations                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `@funduslabs/server`                  | available | JSON:API, input readers and result writing of file routes, errors and the Nitro `errorHandler`, generic middlewares, health, platform JWT authentication of products, Idempotency-Key store, `limitIdleTime` for proxied streams, OpenTelemetry request spans and metrics, OTLP export, Prometheus endpoint                                                                                                                                                                                                    |
| `@funduslabs/authz`                   | available | SpiceDB HTTP API client of the platform, schema composition and fragment check                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `@funduslabs/events-server`           | available | Transactional outbox on the product's table, its dispatcher and delivery targets (platform event intake and authz API, Standard Webhooks), polling workers, Standard Webhooks sender and verifier                                                                                                                                                                                                                                                                                                              |
| `@funduslabs/manifest`                | available | Product manifest schema, validation and `defineManifest`                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `@funduslabs/api-client`              | available | JSON:API client core of every SDK (ADR 0018): error answers as `FundusError` with `details.errors` and `retryAfter`, reading resources and pages, filter and list queries, page iteration, redirect-refusing `fetch`, module transport `moduleFetch`                                                                                                                                                                                                                                                           |
| `@funduslabs/platform-sdk`            | available | Client of the platform API: forwarded JWT and product credential (one cached token per tenant), `authz` (evaluations, lists, relationship writes with ZedTokens), `events.publish`, browser transport `moduleFetch`, read-only users, teams, applications, permissions and roles, service accounts with their tokens and direct roles and permissions (read and manage), webhook subscriptions and deliveries (create, change with `If-Match`, rotate the secret, redeliver), TanStack Query hooks in `/react` |
| `@funduslabs/approvals`               | available | Approval requests with configurable four-eyes decisions; channels (Teams, Slack, ServiceNow) planned                                                                                                                                                                                                                                                                                                                                                                                                           |
| `@funduslabs/testing`                 | available | Development: containers, PostgreSQL roles and tenant queries, service process, HTTP and Mailpit helpers, generic steps, API coverage gate, fake platform for product features, contract test suite                                                                                                                                                                                                                                                                                                             |
| `@funduslabs/identity`                | planned   | Identity contract of the platform; no engine, own OAuth/OIDC code (ADR 0011)                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `@funduslabs/secrets`                 | available | Envelope encryption with a data key per tenant and key management (file, OpenBao or Vault transit), AES-256-GCM bound to tenant and row, rotation, `vault://`/`azkv://` references, `SecretProvider`, client of the secret provider HTTP contract, log redaction, OAuth per person to target systems (discovery, DCR, PKCE, refresh rotation, revocation)                                                                                                                                                      |
| `@funduslabs/secrets-vault`           | available | HashiCorp Vault `SecretProvider`: KV v2 (pinned versions, short cache), dynamic secrets with lease renew and revoke, token, AppRole and Kubernetes auth, tenant and mount allowlist                                                                                                                                                                                                                                                                                                                            |
| `@funduslabs/secrets-azure-key-vault` | available | Azure Key Vault `SecretProvider`: current or pinned versions, short cache bounded by expiry, workload identity, managed identity and client credentials, vault and tenant allowlist with `{tenantId}--` prefixes                                                                                                                                                                                                                                                                                               |
| `@funduslabs/pseudonymization`        | available | Random pseudonyms per tenant with an encrypted mapping (ADR 0013): assignment, re-identification only with a four-eyes approval, erasure with a journal outside backups, key rotation, journal replay and tenant purge; keys through `@funduslabs/secrets`                                                                                                                                                                                                                                                     |
| `@funduslabs/connectors-*`            | planned   | Adapters to IdP, IGA, ITSM, SIEM, messaging, shared by all products                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `@funduslabs/module-sdk`              | available | `defineModule()`, extension points and plugins (`usePlugin()`), `usePlatform()`, `useEvents()`, i18n (English, German), the host side in `/host` (registry and checks of plugins, `createPlatform`, realtime stream) and a test provider in `/testing`                                                                                                                                                                                                                                                         |
| `@funduslabs/plugin-sdk`              | planned   | `defineUiPlugin()` for slot plugins                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `@funduslabs/build`                   | available | Development: `defineRemoteConfig` and `defineHostConfig`, Rsbuild and Module Federation presets with the strict shared singletons, public path and checks of ADR G-0016                                                                                                                                                                                                                                                                                                                                        |
| `@funduslabs/storybook`               | available | Development: every route of an app as a Storybook story with its API mocked by MSW in Storybook, Vitest and end-to-end tests; `ModuleRoutesStory` mounts a remote as the host does                                                                                                                                                                                                                                                                                                                             |
| `create-fundus`                       | planned   | Development: `pnpm create fundus` scaffolds a product or plugin                                                                                                                                                                                                                                                                                                                                                                                                                                                |

The platform itself is not a package: `apps/module-platform` and
`apps/service-platform` in this repository, published as the image
`ghcr.io/funduslabs/fundus-platform` (ADR 0017;
[`deploy/compose/`](../deploy/compose/README.md) runs it locally) and the
Helm chart `oci://ghcr.io/funduslabs/charts/fundus-platform`
(ADR 0019,
[`deploy/charts/fundus-platform/`](../deploy/charts/fundus-platform/README.md)),
which product charts depend on.

## Integration contracts

Changing one is a breaking change for every product and needs an ADR. Each of
the planned ones gets its own ADR before it is implemented.

- **Event envelope** (`EventEnvelope` in `@funduslabs/core`): `id`, `type`
  (`<slug>.<resource>.<event>`), `tenantId`, `occurredAt`, `actor`, `data`,
  `audience` (optional).
- **Webhooks:** Standard Webhooks headers and signature, `EventEnvelope` body.
- **Module contract** (ADR G-0016): remote `fundus_<namespace>`,
  `./routes` with `defineRoutes`, `usePlatform`, shared singletons and the
  version policy.
- **Manifest** (`manifestSchema` in `@funduslabs/manifest`, ADR G-0016):
  `/.well-known/fundus-manifest`, its fields, validation rules and how the
  platform reads it. The registry and proxy check it; the platform serves module
  assets at `/_modules/` and gives the host navigation and slot fills
  through `products`; notifications in the platform API are planned.
- **Configuration** (planned): `fundus.config.yaml`.
- **Request JWT** (`createPlatformJwtVerifier` in `@funduslabs/server`): an RFC 9068 access token with the claims of policy § 9.6, at most 60 seconds; key rotation of ADR G-0012 §4.
- **Authorisation schema** (planned): base schema and product fragments.
- **Identity** (`Principal`, `Session` in `@funduslabs/auth`): one tenant per principal.
- **Errors** (`FundusError`): stable codes, RFC 9457 responses.

## Testing a product against the platform

A product's Cucumber features run against the **fake platform** of
`@funduslabs/testing` (`startFakePlatform`, `defineFakePlatformSteps`), not
against a real `fundus-platform`: it keeps the product's suite fast and
independent of platform changes. It plays the platform as the product sees
it (ADR G-0012 §4, §5, §6, §12.8): the JWKS, product JWTs with the exact
claims, the client credentials grant, `/authz/*` on a real SpiceDB with the
base schema and the product's fragment, `POST /events` recorded for
assertions, and the proxy for `/api/<slug>/…` with its checks that the
product is enabled and of permissions. The real platform image is reserved
for a product's end-to-end and benchmark runs.

## Contract tests

`@funduslabs/testing` ships the suite every service runs in CI (ADR G-0011
§12, ADR G-0013 §3.8, ADR 0020): Cucumber features in its `contract/` folder that a
service adds to its Cucumber paths, the steps behind them
(`defineContractSteps`), and `checkContractCoverage`, a gate run after
Cucumber. The features check the manifest and its SpiceDB fragment
(`relation tenant` and `& tenant->member`), that every operation that
requires credentials answers `401` without a valid JWT, `tenant_id`
columns, composite keys and forced row-level security on the database
schema, that every state-changing operation declares `x-fundus-events`,
signed webhooks received once, health, version and trace context, English
and German messages, and that no internal module reaches into another's
files or tables. The gate fails when an operation that addresses a
tenant's resource by path was never probed from another tenant (the
two-tenant steps of the service's own isolation features) or when an
operation that declares events never wrote one to the outbox.

## Requirements every open-source product meets

- One image `fundus-<slug>`, PostgreSQL, no mandatory SaaS dependency
- Useful standalone, without Fundus Cloud or other Fundus products
- No login of its own; reachable only through the platform
- Multi-tenancy from day one, following the isolation rules above
- An `EventEnvelope` for every state change, delivered through the outbox
- Works with one tenant or many and with several replicas
- i18n (at least English and German), WCAG 2.2 AA
- Passes the contract test suite
- Apache-2.0 license

Fundus Cloud adds further login methods, audit and compliance features,
cross-product integration and SLAs. It is built on the published open-source
packages and images, outside the public repositories (ADR G-0004).
