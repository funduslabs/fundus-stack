# AGENTS.md

Guidance for anyone (human or coding agent) working in this repository.
Tool-agnostic on purpose: no instructions here depend on a specific assistant.

## What this is

Fundus makes AI usable in **large organisations** (AI products, agents, vibe
coding) in a way their architects, security and compliance can approve. Each
product is an open-source project in its own repository (`fundus-<slug>`),
self-hosted and standalone. Fundus Cloud adds audit, compliance, additional
login methods, cross-project integration and SLAs.

**This repository, `fundusstack`, holds the shared building blocks** every
product uses: errors, config, logging, IDs, the event envelope, identity and
roles, the login screen, and the conventions and contracts that make the
products fit together.

Read first: `docs/architecture.md`, then `docs/conventions.md`.

## Repositories

| Repository      | Contents                                                       |
| --------------- | -------------------------------------------------------------- |
| `workspace`     | Private development root: `repos.json`, global ADRs, org rules |
| `fundusstack`   | Shared packages `@funduslabs/*`, stack conventions, local ADRs |
| `fundus-<slug>` | One product: apps, product SDKs, public product docs, ADRs     |
| `fundus-cloud`  | Private: Fundus Cloud                                          |

Products depend on published `@funduslabs/*` versions (ADR G-0005). Product
planning and everything confidential happens outside the public repositories.

Work from the `workspace` checkout (ADR G-0009): it clones every repository
next to this one, and its `AGENTS.md` holds the rules for all repositories.

## Layout

| Path              | Contents                                                                                                                                                      |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `apps/`           | The platform: `app-platform` (the Module Federation host), `service-platform` (ADR G-0008)                                                                    |
| `packages/`       | Production building blocks: `core` → `auth` → `ui`; `config`, `server`, `authz`, `events-server`, `platform-sdk`, `manifest`, `approvals`, `pseudonymization` |
| `tooling/`        | Development packages: `tsconfig`, `build`, `testing`, `storybook`                                                                                             |
| `deploy/`         | `compose/`: the platform for local product development (image `fundus-platform`, ADR 0017)                                                                    |
| `docs/`           | Architecture and conventions; ADRs are in the `workspace` vault (`docs/products/fundusstack/decisions/`)                                                      |
| `.agents/skills/` | Step-by-step workflows (see below)                                                                                                                            |

## Reusable code becomes a module

**Before building anything, ask: could another Fundus project use this?** If
yes, it is a module, not product code. This applies even if only one product
needs it today.

Always modules: login, SSO and sessions, users and tenants, roles and
permissions, approvals, policies, secrets and credentials, connectors (IdP,
IGA, ITSM, SIEM, messaging), HTTP server setup, database access, event
publishing, audit hooks, and UI building blocks (login screen, layout,
navigation, tables, forms).

1. **Look for an existing module first:** the building-blocks table in
   `fundusstack/docs/architecture.md` (and, for Fundus team members, the
   private modules of the organisation). Extend
   it instead of writing a second one.
2. **Otherwise create a new module** where it belongs:

   | The module is                              | Where                                                                         |
   | ------------------------------------------ | ----------------------------------------------------------------------------- |
   | Reusable and open source (the default)     | `fundusstack/packages/<name>` → `@funduslabs/<name>` (skill `shared-package`) |
   | Reusable but confidential or Cloud-only    | a private module of the organisation, never a public repository               |
   | Specific to one product (its domain logic) | that product's repository                                                     |

3. **Products use modules only through their public API** (`src/index.ts`).
   Never copy code between products, never import another product's app.
4. **Keep product logic out of the module.** The product passes in
   configuration, callbacks or adapters.
5. **When unsure, make it a module** and tell the person you are working with
   that you created one. Moving code back into a product is easy; extracting
   it later is not.

## Working model

1. **Reuse before build.** Anything reusable is a module (see above). This
   repository is where reusable open-source modules live, so most new modules
   start here.
2. **Integrate through contracts, not imports.** Products talk via
   events (`EventEnvelope`) and published SDKs, never by importing another product's app.
3. **Decisions that span packages get an ADR in the workspace vault**, in
   `docs/products/fundusstack/decisions/` (workspace skill
   `architecture-decision`), never in this repository. The ADRs cited in this repository (`ADR NNNN`, `ADR G-NNNN`) are being rewritten; until then they are kept read-only in `workspace/tmp/adrs/`.
4. **Only open-source building blocks live here** (ADR G-0004). Cloud-only
   features are not built in public repositories; open-source code provides
   extension points (`AuthProvider`, `EventEnvelope`) for them instead.
5. **Small, stable, product-agnostic.** No product-specific logic in shared packages.

## Skills

Follow the matching workflow in `.agents/skills/<name>/SKILL.md`:

| Skill            | Use when                                                        |
| ---------------- | --------------------------------------------------------------- |
| `shared-package` | Creating or extending a shared building block in `packages/`    |
| `feature-idea`   | Sharpening a new feature idea and filing it in a Linear project |

ADRs are written with the `architecture-decision` skill of the `workspace` repository.

## Rules

- Dependencies point down: product apps → product packages → `ui` → `auth` → `core`.
- Integration contracts (`EventEnvelope`, `Principal`/`Session`, `AuthMethod`,
  `FundusError`) are breaking changes for every product: ADR required.
- Every record and event carries a `tenantId`; every state change emits an `EventEnvelope`.
- Build product UIs from `@funduslabs/ui` (ADR 0007). Missing a component? Add it there
  (presentational only, with a story), do not style one-offs in a product.
- Naming, permissions, events and package rules: `docs/conventions.md`.
- Services are code-first on Nitro file routing (zod in code, one route
  file per operation, OpenAPI from `defineRouteMeta`), tested only with
  Cucumber features through their public API, and follow the code rules of
  ADR G-0013 (summary in `docs/conventions.md`).
- Code, comments, docs and commit messages in English.
- Commit messages and PR titles follow Conventional Commits
  (`feat(auth): …`, `fix(core): …`); hooks and CI check them.
- **This repository will be public.** No customer names, interview notes,
  pricing, Cloud plans or other confidential information.

## Commands

```bash
mise install                       # the command-line tools of mise.toml (gitleaks, oasdiff, helm, …)
pnpm install
pnpm check                         # check:push and the Cucumber features
pnpm check:push                    # OpenAPI, format, lint, secrets, shell and YAML, types, tests, build (pre-push hook, needs Docker)
pnpm check:commits <base> <head>   # message, scope, secrets, changesets and breaking changes of every commit
pnpm test:features                 # Cucumber features of the services (needs Docker)
pnpm format                        # oxfmt
pnpm lint                          # oxlint
pnpm knip                          # unused files, exports, dependencies
pnpm storybook                     # @funduslabs/ui component docs on :6006
pnpm changeset                     # record a change to a published package
```

Dependency versions live in the `catalog:` of `pnpm-workspace.yaml`.
Packages export `src/` directly, so no build is needed for dev or tests.

## Definition of done

- `pnpm check` passes.
- Changeset added for every changed published package.
- ADR written if a contract or cross-cutting decision changed (local here,
  global in `workspace`).
- `docs/architecture.md` and the package README reflect the change.
