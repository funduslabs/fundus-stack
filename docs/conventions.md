# Conventions

## Repositories and layout

([ADR G-0008](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0008-platform-and-module-federation.md); the
[diagram](https://github.com/funduslabs/workspace/blob/main/docs/decisions/assets/G-0008-platform-architecture.html) shows how the pieces fit at runtime.)

Every repository uses the same top-level folders: `apps/` for deployables,
`packages/` for production packages (they end up in `dependencies`),
`tooling/` for development packages (only ever in `devDependencies`),
`deploy/` for compose files, Helm charts and infrastructure, and
`docs/decisions/` for ADRs. A folder that a repository does not need is left out.

**`fundusstack`** (public): the platform and the building blocks.

```
apps/
  module-platform/      platform frontend: Module Federation host, login, admin, plugin slots
  service-platform/     platform monolith: identity, tenants, proxy, authorisation API, registry, webhooks, realtime
packages/               production → @fundusstack/<name>
  core/ auth/ events/ ui/                          foundation
  server/ db/ authz/ config/ identity/ events-server/   service building blocks
  manifest/             product manifest schema and validation
  module-sdk/           what a product module uses: defineModule(), usePlatform()
  plugin-sdk/           what a UI plugin uses: defineUiPlugin()
tooling/                development → @fundusstack/<name>
  tsconfig/             strict TypeScript configs
  build/                Rsbuild and Module Federation presets
  testing/              fake platform, test principal, test tenant
  create-fundus/        `pnpm create fundus`, with templates/product and templates/plugin
deploy/
  compose/              platform for local product development
  charts/fundus-platform/
docs/decisions/
```

**`fundus-<slug>`**: one repository per product, public or private, same layout.

```
apps/
  module-<slug>/            product frontend: Module Federation remote fundus_<slug>
  service-<slug>/           product backend; its image also serves the module (one image per product)
packages/
  <slug>-contracts/         published: manifest, events, SpiceDB schema fragment, slots, API schema
  <slug>-sdk/               published: API client
  <slug>-domain/            internal domain logic, not published
tooling/                    optional, development helpers of this product
deploy/
  compose.yaml              open-source bundle: platform images + product images (public products)
  charts/fundus-<slug>/     depends on the fundus-platform chart
  .env.example
docs/decisions/
```

**`fundusplatform`** (private): everything that only runs in Fundus Cloud,
plus strategy, discovery and the internal docs of every product (ADR G-0005).

```
docs/                       strategy, Fundus Cloud
discovery/                  conversation guide, problem log, interview notes
projects/<slug>/            internal product docs: ideas, specs, editions
apps/
  service-<name>/           Cloud services, e.g. service-audit, service-compliance
extensions/
  <target>-<name>/          plugin for one product, e.g. mcp-gateway-audit-tab
    module/                 UI plugin (Module Federation remote)
    service/                optional webhook consumer
packages/                   private production libraries → @fundusstack/<name>
tooling/                    private development helpers
deploy/
  environments/<env>/cloud.yaml   pinned versions of platform, products, extensions, services
  charts/  infra/
docs/decisions/
```

Dependencies point one way: `fundusplatform` → `fundus-<slug>` → `fundusstack`,
always through published packages, images and contracts. Plugins depend on a
product's `<slug>-contracts`, never on its apps.

## Naming

| Thing                     | Pattern                                                                                                                                                                           | Example                                           |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| Project slug              | kebab-case                                                                                                                                                                        | `access-reviews`                                  |
| Product name              | `Fundus <Name>`                                                                                                                                                                   | Fundus Access Reviews                             |
| Product repository        | `fundus-<slug>`                                                                                                                                                                   | `funduslabs/fundus-access-reviews`                |
| Product id / event source | `fundus-<slug>`                                                                                                                                                                   | `fundus-access-reviews`                           |
| Frontend app              | `apps/module-<slug>`                                                                                                                                                              | `apps/module-platform`, `apps/module-mcp-gateway` |
| Backend app               | `apps/service-<slug>`                                                                                                                                                             | `apps/service-mcp-gateway`                        |
| App package name          | `@fundusstack/<app folder>`, `"private": true`                                                                                                                                    | `@fundusstack/module-mcp-gateway`                 |
| Container image           | `fundus-<slug>`, one per product                                                                                                                                                  | `fundus-mcp-gateway`, `fundus-platform`           |
| Shared package            | `packages/<name>` (fundusstack)                                                                                                                                                   | `packages/auth` → `@fundusstack/auth`             |
| Development package       | `tooling/<name>`                                                                                                                                                                  | `tooling/tsconfig` → `@fundusstack/tsconfig`      |
| Product package / SDK     | `packages/<slug>-<part>`                                                                                                                                                          | `packages/audit-sdk` → `@fundusstack/audit-sdk`   |
| Private package           | same scope; `"private": true`, or restricted access for private products                                                                                                          | `@fundusstack/audit-contracts`                    |
| Extension                 | `extensions/<target>-<name>` → `@fundusstack/ext-<target>-<name>`                                                                                                                 | `@fundusstack/ext-mcp-gateway-audit-tab`          |
| Module Federation name    | `fundus_<slug_snake>`, extensions `fundus_ext_<target>_<name>`                                                                                                                    | `fundus_mcp_gateway`                              |
| Routes                    | frontend `/<slug>/…`, API `/api/<slug>/…`                                                                                                                                         | `/api/mcp-gateway/servers`                        |
| Plugin slot               | `<slug>.<view>.<place>`                                                                                                                                                           | `mcp-gateway.server_detail.tabs`                  |
| Database                  | one per bundle, a schema `<slug_snake>` and roles per product ([G-0011](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0011-reference-architecture.md) §2.5)  | `mcp_gateway`                                     |
| Event type                | `<event_prefix>.<snake_resource>_<past_tense>`, prefix unique per product ([G-0012](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0012-event-type-names.md)) | `access_review.campaign_completed`                |
| Permission                | SpiceDB, namespaced `<slug>/<definition>#<permission>`                                                                                                                            | `audit/audit_log#export`                          |
| ID prefix                 | short, lowercase                                                                                                                                                                  | `evt_…`, `usr_…`, `rev_…`                         |

## Packages

- ESM only, `"type": "module"`, TypeScript source in `src/`.
- Inside a repo, `exports` point at `src/*.ts`, so apps and tests use the
  source directly with no build step. `publishConfig.exports` points at `dist/`
  for npm; pnpm swaps them on publish.
- Libraries build with `tsdown`, test with `vitest`, typecheck with `tsc --noEmit`.
- Shared dependency versions live in the `catalog:` of `pnpm-workspace.yaml`.
  Reference them as `"react": "catalog:"`, packages of the same repository as
  `"workspace:^"`, shared packages from another repository by their published
  npm version (ADR G-0005).
- Every package of the organisation uses the npm scope `@fundusstack`,
  public or private; no other scope (ADR G-0008).
- Every repository uses the same tooling (pnpm, Turborepo, TypeScript, oxlint,
  oxfmt, Vitest, Changesets, knip, sherif, publint, commitlint, husky, Snyk,
  Renovate) and the same `pnpm check` (ADR G-0001, ADR G-0006). Private
  repositories leave out publint and Changesets.
- Renovate merges through GitHub's native auto-merge, so the default branch
  needs branch protection that requires the CI and Snyk checks.
- Renovate merges dependency updates automatically when CI is green. Keep CI
  meaningful; never skip checks to get a PR merged.

## Code

- Linting with oxlint (`pnpm lint`), formatting with oxfmt (`pnpm format`).
- No unused files, exports or dependencies (`pnpm knip`), consistent
  `package.json` files (`pnpm sherif`), valid published packages (`pnpm publint`).
- Throw `FundusError` with a code for errors that cross a boundary; return
  `Result` for expected failures.
- Every state change emits a `FundusEvent` through the outbox (ADR G-0011).
- Code, comments, docs and commit messages in English (international open source).
- Commit messages and pull request titles follow
  [Conventional Commits](https://www.conventionalcommits.org/), e.g.
  `feat(auth): add SAML login method`. commitlint checks them in the
  `commit-msg` hook and in CI. The scope is the package name without
  `@fundusstack/` (`core`, `auth`, `ui`, `tsconfig`) or the area (`ci`, `deps`, `docs`).
- Git hooks (husky): `pre-commit` formats and lints staged files,
  `pre-push` runs `pnpm check`. Do not bypass them with `--no-verify`.

## Releases

- Every change to a published package needs a changeset (`pnpm changeset`).
- Semantic versioning. Changes to integration contracts (see architecture) are major.
