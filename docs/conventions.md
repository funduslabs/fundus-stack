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
  testing/              service test setup, generic steps, API coverage gate; fake platform planned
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
| Routes                    | frontend `/<slug>/…`, API `/api/<slug>/v1/…`                                                                                                                                      | `/api/mcp-gateway/v1/servers`                     |
| Plugin slot               | `<slug>.<view>.<place>`                                                                                                                                                           | `mcp-gateway.server_detail.tabs`                  |
| Database                  | one per bundle, a schema `<slug_snake>` and roles per product ([G-0011](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0011-reference-architecture.md) §2.5)  | `mcp_gateway`                                     |
| Event type                | `<event_prefix>.<snake_resource>_<past_tense>`, prefix unique per product ([G-0014](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0014-event-type-names.md)) | `access_review.campaign_completed`                |
| Permission                | SpiceDB, namespaced `<slug>/<definition>#<permission>`                                                                                                                            | `audit/audit_log#export`                          |
| ID prefix                 | short, lowercase                                                                                                                                                                  | `evt_…`, `usr_…`, `rev_…`                         |

## Packages

- ESM only, `"type": "module"`, TypeScript source in `src/`.
- Inside a repo, `exports` point at `src/*.ts`, so apps and tests use the
  source directly with no build step. `publishConfig.exports` points at `dist/`
  for npm; pnpm swaps them on publish.
- Libraries build with `tsdown`, test with `vitest` through their public
  exports, typecheck with `tsc --noEmit`. Services test with Cucumber
  instead (see [Services](#services)).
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

## HTTP APIs

([ADR G-0012](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0012-platform-api-and-access-model.md);
the platform's resources are in [ADR 0010](./decisions/0010-service-platform-api-v1.md).)

Every resource API follows [JSON:API 1.1](https://jsonapi.org/format/1.1/).
The hand-written OpenAPI document is the source; zod schemas, types and the
route table are generated from it ([ADR G-0013](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0013-spec-first-services.md)).

| Topic          | Rule                                                                                                       |
| -------------- | ---------------------------------------------------------------------------------------------------------- |
| Paths          | `/api/<slug>/v1/<resources>`; a breaking change gets `/v2`                                                 |
| Media type     | `application/vnd.api+json`                                                                                 |
| Resource types | plural, kebab-case: `service-accounts`, `webhook-deliveries`                                               |
| Members        | camelCase: `displayName`, `expiresAt`; timestamps ISO 8601 UTC                                             |
| IDs            | `createId` with a prefix (`usr_…`); never sequences                                                        |
| Lists          | cursor pagination profile: `page[size]` (default 50, max 200), `page[after]`, `page[before]`, `links.next` |
| Filters        | `filter[<field>]=a,b` (equality, comma = in); `filter[search]` only where declared                         |
| Sorting        | `sort=name,-createdAt` on declared fields                                                                  |
| Includes       | `include` of declared relationships, one level deep; `fields[<type>]` everywhere                           |
| State changes  | `PATCH` of an attribute (`status: deactivated`); the event type follows (`user.deactivated`)               |
| Commands       | `POST /<resources>/{id}/<verb>` (`/invitations/{id}/resend`), returning a resource document                |
| Concurrency    | strong `ETag` on every resource; `PATCH` and `DELETE` of configuration require `If-Match` (412)            |
| Retries        | `Idempotency-Key` on every `POST` that creates something                                                   |
| Secrets        | returned once, in `meta.secret` of the `201` response                                                      |
| Errors         | JSON:API `errors` with `status`, `code` (the `FundusError` code), `title`, `detail`, `source.pointer`      |
| Not found      | a missing resource and a denied one are both `404`                                                         |
| Rate limits    | `429` with `Retry-After`, `RateLimit` and `RateLimit-Policy` headers                                       |
| OpenAPI        | 3.1, written by hand in `openapi/v1.yaml`; served at `/api/<slug>/v1/openapi.json`                         |
| SDK            | one hand-written `<slug>-sdk` on `openapi-typescript` types and `openapi-fetch`, React hooks in `/react`   |

Exceptions are documented in the OpenAPI document: the platform's
authorisation API (`/authz/*`, plain JSON), protocol endpoints with their own
standards (OIDC, OAuth, SSE, health, version) and product
protocols such as MCP.

## Services

([ADR G-0013](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0013-spec-first-services.md).) Every `apps/service-<slug>` follows these rules; packages
should follow them too.

- **Spec first.** `openapi/v1.yaml` is the source of truth.
  `scripts/generateContract.ts` generates `src/generated/` (zod `schemas/`,
  `interfaces/`, the `operations.ts` route table); generated files are
  committed and CI fails when they are out of date.
- **Nitro without file routing.** One catch-all handler and one plugin; a
  dispatcher matches the route table, validates with the generated schemas
  and calls the handler registered for the `operationId`.
- **Layers.** `handler → service → repository / client → mapper`; every
  function takes `(context, input)`. Only repositories touch tables.
- **Testing.** No unit tests. Black-box Cucumber features through the public
  API (`features/<tag>/<operationId>.feature`), infrastructure in
  Testcontainers (`GenericContainer`), the service as a real process.
  Gate: every operation × every documented status hit by a scenario. Line
  coverage (`NODE_V8_COVERAGE` + `c8`) is reported, not a gate. Time-based
  behaviour uses durations from `fundus.config.yaml`, never a test clock.
- **Code.**
  - One export per file, named like the file; re-export-only `index.ts`
    files are the exception.
  - Types and interfaces in `interfaces/` folders.
  - Functions only; classes only where a library requires one.
  - More than three parameters become one typed input object; no boolean
    parameters (split the function).
  - camelCase functions, variables and folders; PascalCase types. Folder
    names: `handlers`, `services`, `repositories`, `mappers`, `interfaces`,
    `tables`, `clients`, `middlewares`.
  - JSDoc on every function, type, interface member and constant.
  - Small functions, readable over clever; no runtime dependency unless it
    is really needed.

## Releases

- Every change to a published package needs a changeset (`pnpm changeset`).
- Semantic versioning. Changes to integration contracts (see architecture) are major.
