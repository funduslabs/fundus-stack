# Architecture

## The idea

Fundus is a family of products that make AI usable in **large
organisations**. Architecturally, three rules shape everything:

1. **Every product works on its own.** The open-source edition is self-hosted
   and standalone, in its own repository.
2. **Together they work better.** Products share login, roles, UI and an
   event format from this repository.
3. **Open source provides extension points, Fundus Cloud plugs in.** Cloud-only
   features are not built in public repositories ([ADR 0004](./decisions/0004-open-source-and-cloud.md)).

## Repositories

([ADR 0005](./decisions/0005-repository-per-product.md))

```
fundusstack/            this repository: shared building blocks, conventions, ADRs
  packages/             @fundus/tsconfig, core, auth, ui, ... (published to npm)
  docs/

fundus-<slug>/          one repository per product, e.g. fundus-mcp-gateway
  apps/                 deployables: API, web UI, workers
  packages/             product SDKs, e.g. @fundus/mcp-gateway-sdk (published)
  docs/decisions/       product ADRs
```

Products depend on **published** `@fundus/*` versions. During local
development, link a sibling checkout (`pnpm link ../fundusstack/packages/<name>`).
All repositories share the same tooling, `pnpm check`, Snyk and Renovate
(ADR 0001, ADR 0006).

## First product

The Fundus MCP Gateway (`fundus-mcp-gateway`) is built first. It needs almost
every shared building block, so the planned packages below are extracted from
its requirements: anything useful beyond MCP becomes a shared package here
that the gateway consumes.

## Layers and dependency rules

```
 fundus-<slug>/apps/*      deployables of a product: API, web UI, workers
      │
 fundus-<slug>/packages/*  product libraries and SDKs (e.g. @fundus/mcp-gateway-sdk)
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

| Package                | Status    | What it gives every product                                                      |
| ---------------------- | --------- | -------------------------------------------------------------------------------- |
| `@fundus/tsconfig`     | available | Strict TypeScript configs                                                        |
| `@fundus/core`         | available | `FundusError`, `Result`, `createId`, `loadConfig`, `createLogger`, `FundusEvent` |
| `@fundus/auth`         | available | `Principal`, `Session`, `AuthMethod`, `definePolicy` (RBAC), `AuthProvider`      |
| `@fundus/ui`           | available | Design system: accessible components, layouts, `LoginScreen` (ADR 0007)          |
| `@fundus/server`       | planned   | HTTP server kit: auth middleware, error mapping, health checks, OpenAPI          |
| `@fundus/db`           | planned   | PostgreSQL access, migrations, tenant scoping                                    |
| `@fundus/events`       | planned   | Publishing/consuming `FundusEvent`s (outbox, webhooks, queue adapters)           |
| `@fundus/auth-server`  | planned   | Concrete `AuthProvider`: sessions, OIDC, SAML, SCIM, JML, JIT (see ADR 0003)     |
| `@fundus/policy`       | planned   | Attribute-based decisions (Cedar), simulation, observe mode                      |
| `@fundus/approvals`    | planned   | Four-eyes approvals, approval requests via Teams/Slack/ServiceNow                |
| `@fundus/secrets`      | planned   | Credentials from Vault, Key Vault, CyberArk; token exchange                      |
| `@fundus/connectors-*` | planned   | Adapters to IdP, IGA, ITSM, SIEM, messaging, shared by all products              |
| `@fundus/app-shell`    | planned   | `AppShell` from `ui` wired to auth: tenant switcher, user menu, product switcher |

## Integration contracts

These are the contracts that make the stack more than a collection of tools.
Changing them is a breaking change for every product and needs an ADR.

- **Event envelope** (`FundusEvent` in `@fundus/core`): `id`, `type`
  (`<product>.<past_tense_verb>`), `source` (`fundus-<slug>`), `tenantId`, `actor`, `occurredAt`, `data`.
- **Identity** (`Principal`, `Session` in `@fundus/auth`): one tenant per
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
published open-source packages and images, outside the public repositories (ADR 0004).
