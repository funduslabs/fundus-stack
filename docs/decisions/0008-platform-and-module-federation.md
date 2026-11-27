# 0008: Platform, module-federated products and repository roles

- Status: proposed
- Date: 2026-11-27
- Builds on: [0003](./0003-shared-auth-and-ui.md), [0004](./0004-open-source-and-cloud.md)
- Amends: [0005](./0005-repository-per-product.md) (fundusstack now also ships the platform apps;
  private products and Fundus Cloud get their own repositories)

Diagram: [`assets/0008-platform-architecture.html`](./assets/0008-platform-architecture.html)
(open it in a browser; it switches between the open-source bundle and Fundus Cloud).

## Context

Every Fundus product needs the same base: login, SSO and sessions, users and
tenants, roles, logging and a recognisable layout. Each product must also be
self-hostable and useful on its own (ADR 0004), and live in its own
repository (ADR 0005). Fundus Cloud runs all products together for one
organisation, with one login, one navigation and features that span products
(audit, compliance, additional login methods, cross-product integration).

Without a shared runtime structure, each product would embed its own copy of
login and administration, and combining products would mean integrating
several separate web apps behind one domain. Without clear repository roles,
it would be unclear where a frontend, a backend, a plugin or a deployment
belongs.

## Decision

### Runtime

1. **The platform is the core.** It is a product with the slug `platform`
   and two parts:
   - `module-platform`: the frontend host (app shell). It owns login, user and
     tenant administration, navigation, layout, the product switcher and the
     plugin slots, and loads product modules via Module Federation.
   - `service-platform`: its backend. Users, tenants, roles, SSO and sessions,
     logging, the registry of product manifests and event publishing.
2. **Every product is a module plus a service.**
   - `module-<slug>` is a Module Federation remote that the platform loads at
     runtime. It does not ship its own login or administration.
   - `service-<slug>` is the product backend with its own database. It
     authenticates against `service-platform` via the `Principal` / `Session`
     contracts.
   - Each product describes itself in a manifest (id, module URL, routes,
     navigation, permissions, plugin slots, required platform version). The
     platform registers products from their manifests.
   - Products integrate only through `FundusEvent`s and published SDKs, never
     by importing another product's code. Every service publishes its state
     changes as `FundusEvent`s with a `tenantId`.
3. **The open-source edition is a composition, not a fork.** A product's
   `deploy/` folder combines the published platform images with the
   product's own images into one self-hostable bundle.
4. **Fundus Cloud runs the same images together.** One platform hosts all
   product modules; one `service-platform` serves all products.
5. **Cloud features are added next to the products, not inside them.**
   - **Cloud services** run beside the product services and consume
     `FundusEvent`s or register additional `AuthProvider`s.
   - A **plugin system** lets them extend a product: UI plugins render into
     slots that the platform and the product modules expose, service plugins
     attach to hooks in the product service. Without Fundus Cloud the slots
     stay empty and the product works unchanged.
   - Plugins depend on a product's published `<slug>-contracts` package
     (manifest, events, permissions, slots, hooks), never on its apps.

### Repositories

6. **`fundusstack`** (public) holds the platform and everything needed to
   build, integrate and extend products:
   - `apps/`: `module-platform`, `service-platform`
   - `packages/`: production packages that end up in `dependencies`
     (`core`, `auth`, `events`, `ui`, server building blocks, `manifest`,
     `module-sdk`, `plugin-sdk`)
   - `tooling/`: development packages that only end up in
     `devDependencies` (`tsconfig`, build presets, testing helpers, the
     `create-fundus` scaffolder with its templates)
   - `deploy/`: the `fundus-platform` Helm chart and a compose setup for
     local development
7. **`fundus-<slug>`**: one repository per product, public or private, with
   the same layout. It contains the product's module, service, contracts and
   SDK, and for public products the open-source bundle in `deploy/`. Private
   products differ only in visibility and npm scope, so open-sourcing one
   does not change its structure.
8. **`fundusplatform`** (private) holds everything that only runs in Fundus
   Cloud: Cloud services, extensions (plugins for products), private
   libraries and tooling, and the deployment of the platform with all
   products per environment (pinned versions of platform, products,
   extensions and services).
9. **Dependencies point one way:** `fundusplatform` → `fundus-<slug>` →
   `fundusstack`, always through published packages, images and contracts.

Folder layouts and naming rules are in [conventions](../conventions.md).

## Consequences

- Login, administration and layout exist once. A new product starts as a
  module plus a service and gets the platform for free.
- The open-source bundle and Fundus Cloud run identical images, so there is
  one thing to test, secure and release.
- fundusstack becomes the release root: besides npm packages it publishes the
  platform images and Helm chart. Product manifests declare which platform
  versions they support, and Fundus Cloud checks this before a deploy.
- New contracts are needed and become breaking changes for every product:
  the module contract between platform and product module (exposed module,
  mount API, routing, shared dependencies such as React and `@fundus/ui`),
  the manifest, and the plugin contract (slots, hooks, registration). Each
  gets its own ADR before it is implemented.
- Slots and hooks in `<slug>-contracts` are part of a product's semver: renaming
  one is a major release, because extensions depend on it.
- Shared dependency versions across platform and modules must be coordinated;
  a module built against an incompatible `@fundus/ui` or React version can
  break the platform at runtime.
- `service-platform` is a runtime dependency of every product. It has to be
  small, stable and highly available in Fundus Cloud.
- With many products in one platform, permission names can collide
  (`server:read` in two products). Prefixing them with the product slug is a
  contract change and needs its own ADR.
- Migration in this repository: `packages/tsconfig` moves to
  `tooling/tsconfig` (package name unchanged), and the planned
  `@fundus/app-shell` becomes the `module-platform` app plus `@fundus/module-sdk`.

## Alternatives considered

- **Each product as a standalone web app with its own login:** simplest per
  product, but duplicates login and administration and makes Fundus Cloud a
  set of loosely linked apps.
- **One frontend monolith with all products as packages:** a consistent UI,
  but products can no longer be released or self-hosted independently, which
  conflicts with ADR 0005.
- **Iframe or link-based integration:** strong isolation, but poor user
  experience (navigation, theming, deep links) and no shared components.
- **Cloud features as feature flags inside the products:** easier wiring, but
  puts non-public code paths into public repositories (rejected in ADR 0004).
- **Private products inside the private platform repository:** fewer
  repositories, but open-sourcing a product would mean extracting it, and
  private and public products would follow different layouts.
