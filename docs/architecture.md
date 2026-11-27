# Architecture

## The idea

Fundus is a family of products that make AI usable in **large
organisations**. Architecturally, three rules shape everything:

1. **Every product works on its own.** The open-source edition is self-hosted
   and standalone, in its own repository.
2. **Together they work better.** Products share login, roles, UI and an
   event format from this repository.
3. **Open source provides extension points, Fundus Cloud plugs in.** Cloud-only
   features are not built in public repositories ([ADR G-0004](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0004-open-source-and-cloud.md)).

## Repositories

([ADR G-0005](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0005-repository-per-product.md), amended by
[ADR G-0008](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0008-platform-and-module-federation.md))

```
fundusstack/            this repository (public): the platform and the building blocks
  apps/                 module-platform, service-platform
  packages/             production packages @fundusstack/core, auth, ui, ... (published to npm)
  tooling/              development packages @fundusstack/tsconfig, build, testing, ...
  deploy/               fundus-platform chart, local compose setup

fundus-<slug>/          one repository per product, public or private, e.g. fundus-mcp-gateway
  apps/                 module-<slug> (frontend), service-<slug> (backend)
  packages/             <slug>-contracts, <slug>-sdk (published)
  deploy/               open-source bundle

fundusplatform/         private: Fundus Cloud services, extensions, cloud deployment, internal docs
```

Dependencies point one way: `fundusplatform` → `fundus-<slug>` → `fundusstack`.
Products depend on **published** `@fundusstack/*` versions. During local
development, link a sibling checkout (`pnpm link ../fundusstack/packages/<name>`).
All repositories share the same tooling, `pnpm check`, Snyk and Renovate
(ADR G-0001, ADR G-0006). Folder layouts and names: [conventions](./conventions.md).

## First product

The Fundus MCP Gateway (`fundus-mcp-gateway`) is built first. It needs almost
every shared building block, so the planned packages below are extracted from
its requirements: anything useful beyond MCP becomes a shared package here
that the gateway consumes.

## Runtime structure

([ADR G-0008](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0008-platform-and-module-federation.md);
[diagram](https://github.com/funduslabs/workspace/blob/main/docs/decisions/assets/G-0008-platform-architecture.html))

- The **platform** is the core: `module-platform` is the frontend host (app
  shell), `service-platform` its backend for login, SSO, users, tenants, roles
  and logging.
- Every **product** is a `module-<slug>` (a Module Federation remote loaded by
  the platform) plus a `service-<slug>` with its own database.
- The open-source edition composes the platform and one product into one
  bundle. Fundus Cloud runs the same images together and adds Cloud services
  and plugins through extension points (slots, hooks, `AuthProvider`,
  `FundusEvent`).

## Layers and dependency rules

```
 fundus-<slug>/apps/*      deployables of a product: module-<slug>, service-<slug>
      │
 fundus-<slug>/packages/*  product libraries and SDKs (e.g. @fundusstack/mcp-gateway-sdk)
      │
 packages/ui               design system: components, layouts, LoginScreen
      │
 packages/auth             principals, sessions, login methods, RBAC
      │
 packages/core             errors, Result, IDs, config, logging, event envelope
```

- Dependencies only point **down**. `core` depends on nothing internal.
- Products never import from another product's repository except its published SDK. They integrate through
  **events** (`FundusEvent`) and **published SDKs**, so each stays standalone.
- Anything a second product would need goes into a shared package, not into a product.

## Shared building blocks

| Package                      | Status    | What it gives every product                                                                    |
| ---------------------------- | --------- | ---------------------------------------------------------------------------------------------- |
| `@fundusstack/tsconfig`      | available | Strict TypeScript configs (development package in `tooling/`)                                  |
| `@fundusstack/core`          | available | `FundusError`, `Result`, `createId`, `loadConfig`, `createLogger`, `FundusEvent`               |
| `@fundusstack/auth`          | available | `Principal`, `Session`, `AuthMethod`, `definePolicy` (RBAC), `AuthProvider`                    |
| `@fundusstack/ui`            | available | Design system: accessible components, layouts, `LoginScreen` (ADR 0007)                        |
| `@fundusstack/server`        | planned   | HTTP server kit: auth middleware, error mapping, health checks, OpenAPI                        |
| `@fundusstack/db`            | planned   | PostgreSQL access, migrations, tenant scoping                                                  |
| `@fundusstack/events`        | planned   | Publishing/consuming `FundusEvent`s: ports and helpers                                         |
| `@fundusstack/events-server` | planned   | Outbox, webhooks, queue adapters for `FundusEvent`s                                            |
| `@fundusstack/auth-server`   | planned   | Concrete `AuthProvider`: sessions, OIDC, SAML, SCIM, JML, JIT (see ADR 0003)                   |
| `@fundusstack/policy`        | planned   | Attribute-based decisions (Cedar), simulation, observe mode                                    |
| `@fundusstack/approvals`     | planned   | Four-eyes approvals, approval requests via Teams/Slack/ServiceNow                              |
| `@fundusstack/secrets`       | planned   | Credentials from Vault, Key Vault, CyberArk; token exchange                                    |
| `@fundusstack/connectors-*`  | planned   | Adapters to IdP, IGA, ITSM, SIEM, messaging, shared by all products                            |
| `@fundusstack/manifest`      | planned   | Product manifest schema and validation (ADR G-0008)                                            |
| `@fundusstack/module-sdk`    | planned   | What a product module uses inside the platform: `defineModule()`, `usePlatform()` (ADR G-0008) |
| `@fundusstack/plugin-sdk`    | planned   | Writing plugins: `defineUiPlugin()`, `defineHook()` (ADR G-0008)                               |
| `@fundusstack/build`         | planned   | Development: Vite and Module Federation presets for the platform and product modules           |
| `@fundusstack/testing`       | planned   | Development: fake platform, test principal, test tenant                                        |
| `create-fundus`              | planned   | Development: `pnpm create fundus` scaffolds a product or plugin                                |

The platform itself is not a package: `apps/module-platform` and
`apps/service-platform` in this repository, published as container images and
the `fundus-platform` Helm chart (ADR G-0008).

## Integration contracts

These are the contracts that make the stack more than a collection of tools.
Changing them is a breaking change for every product and needs an ADR.

- **Event envelope** (`FundusEvent` in `@fundusstack/core`): `id`, `type`
  (`<product>.<past_tense_verb>`), `source` (`fundus-<slug>`), `tenantId`, `actor`, `occurredAt`, `data`.
- **Identity** (`Principal`, `Session` in `@fundusstack/auth`): one tenant per
  principal, roles resolved to `resource:action` permissions.
- **Login methods** (`AuthMethod`): one description drives backend and `LoginScreen`.
- **Errors** (`FundusError`): stable codes, mapped to HTTP status.

## Requirements every open-source product meets

- Self-hostable (container image, PostgreSQL), no mandatory SaaS dependency
- Useful standalone, without Fundus Cloud or other Fundus projects
- Login via the shared auth packages, no product-specific login
- Multi-tenancy from day one (`tenantId` on every record and event)
- A `FundusEvent` for every state change (the hook for Cloud audit and compliance)
- i18n (at least English and German)
- Apache-2.0 license

Fundus Cloud adds on top: central audit trail, compliance features,
additional login methods, cross-project integration, SLAs. It is built on the
published open-source packages and images, outside the public repositories (ADR G-0004).
