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
packages/               production → @funduslabs/<name>
  core/ auth/ events/ ui/                          foundation
  server/ db/ authz/ config/ identity/ events-server/   service building blocks
  approvals/            approval requests with four-eyes decisions
  manifest/             product manifest schema and validation
  platform-sdk/         client of the platform API: transports, authz, events
  module-sdk/           what a product module uses: defineRoutes(), usePlatform()
  plugin-sdk/           what a UI plugin uses: defineUiPlugin()
tooling/                development → @funduslabs/<name>
  tsconfig/             strict TypeScript configs
  build/                Rsbuild and Module Federation presets
  testing/              service test setup, generic steps, API coverage gate, fake platform, contract test suite
  create-fundus/        `pnpm create fundus`, with templates/product and templates/plugin
deploy/
  compose/              platform for local product development
  charts/fundus-platform/
docs/decisions/
```

**`fundus-<slug>`**: one repository per product, public or private, same layout.

```
apps/
  module-<slug>/            product frontend: Module Federation remote fundus_<slug_snake>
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
packages/                   private production libraries → @funduslabs/<name>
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

| Thing                     | Pattern                                                                                                                                                                                                                          | Example                                                |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| Project slug              | kebab-case                                                                                                                                                                                                                       | `access-reviews`                                       |
| Product name              | `Fundus <Name>`                                                                                                                                                                                                                  | Fundus Access Reviews                                  |
| Product repository        | `fundus-<slug>`                                                                                                                                                                                                                  | `funduslabs/fundus-access-reviews`                     |
| Product id / event source | `fundus-<slug>`                                                                                                                                                                                                                  | `fundus-access-reviews`                                |
| Frontend app              | `apps/module-<slug>`                                                                                                                                                                                                             | `apps/module-platform`, `apps/module-mcp-gateway`      |
| Backend app               | `apps/service-<slug>`                                                                                                                                                                                                            | `apps/service-mcp-gateway`                             |
| App package name          | `@funduslabs/<app folder>`, `"private": true`                                                                                                                                                                                    | `@funduslabs/module-mcp-gateway`                       |
| Container image           | `fundus-<slug>`, one per product                                                                                                                                                                                                 | `fundus-mcp-gateway`, `fundus-platform`                |
| Shared package            | `packages/<name>` (fundusstack)                                                                                                                                                                                                  | `packages/auth` → `@funduslabs/auth`                   |
| Development package       | `tooling/<name>`                                                                                                                                                                                                                 | `tooling/tsconfig` → `@funduslabs/tsconfig`            |
| Product package / SDK     | `packages/<slug>-<part>`                                                                                                                                                                                                         | `packages/audit-sdk` → `@funduslabs/audit-sdk`         |
| Private package           | same scope; `"private": true`, or restricted access for private products                                                                                                                                                         | `@funduslabs/audit-contracts`                          |
| Extension                 | `extensions/<target>-<name>` → `@funduslabs/ext-<target>-<name>`                                                                                                                                                                 | `@funduslabs/ext-mcp-gateway-audit-tab`                |
| Module Federation name    | `fundus_<slug_snake>`, extensions `fundus_ext_<target>_<name>`                                                                                                                                                                   | `fundus_mcp_gateway`                                   |
| Routes                    | frontend `/<slug>/…`, API `/api/<slug>/v1/…`                                                                                                                                                                                     | `/api/mcp-gateway/v1/servers`                          |
| Plugin slot               | `<slug>.<view>.<place>`                                                                                                                                                                                                          | `mcp-gateway.server_detail.tabs`                       |
| Database                  | one per bundle, a schema `<slug_snake>` and roles per product ([G-0011](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0011-reference-architecture.md) §2.5)                                                 | `mcp_gateway`                                          |
| Event type                | `<event_prefix>.<snake_resource>_<past_tense>`, prefix unique per product ([G-0014](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0014-event-type-names.md))                                                | `access_review.campaign_completed`                     |
| Permission, tenant-wide   | `<namespace>.<verb>_<noun>`, namespace in snake_case, declared in the manifest and given through roles ([G-0012](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0012-platform-api-and-access-model.md) §6.6) | `platform.manage_users`, `mcp_gateway.approve_servers` |
| Permission, per object    | SpiceDB schema fragment, namespaced `<namespace>/<definition>#<permission>`                                                                                                                                                      | `audit/audit_log#export`                               |
| ID prefix                 | short, lowercase                                                                                                                                                                                                                 | `evt_…`, `usr_…`, `rev_…`                              |

## Packages

- ESM only, `"type": "module"`, TypeScript source in `src/`.
- Inside a repo, `exports` point at `src/*.ts`, so apps and tests use the
  source directly with no build step. `publishConfig.exports` points at `dist/`
  for the published package; pnpm swaps them on publish.
- Libraries build with `tsdown`, test with `vitest` through their public
  exports, typecheck with `tsc --noEmit`. Services test with Cucumber
  instead (see [Services](#services)).
- Shared dependency versions live in the `catalog:` of `pnpm-workspace.yaml`.
  Reference them as `"react": "catalog:"`, packages of the same repository as
  `"workspace:^"`, shared packages from another repository by their published
  npm version (ADR G-0005).
- Every package of the organisation uses one npm scope, public or private; no
  other scope (ADR G-0008). For now that scope is `@funduslabs`, because the
  packages are published to GitHub Packages, which only accepts the scope of
  the owning organisation (see [Releases](#releases)). The planned scope
  `@fundusstack` comes back with the move to the public npm registry.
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
  `@funduslabs/` (`core`, `auth`, `ui`, `tsconfig`) or the area (`ci`, `deps`, `docs`).
- Git hooks (husky): `pre-commit` formats and lints staged files,
  `pre-push` runs `pnpm check:push` (`pnpm check` without the Cucumber
  features, which CI runs). Do not bypass them with `--no-verify`.

## HTTP APIs

([ADR G-0012](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0012-platform-api-and-access-model.md);
the platform's resources are in [ADR 0010](./decisions/0010-service-platform-api-v1.md).)

Every resource API follows [JSON:API 1.1](https://jsonapi.org/format/1.1/).
zod schemas in code are the source of validation and types; Nitro generates
the OpenAPI document from the route metadata written next to them
([ADR G-0013](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0013-code-first-services.md)).

| Topic          | Rule                                                                                                            |
| -------------- | --------------------------------------------------------------------------------------------------------------- |
| Paths          | `/api/<slug>/v1/<resources>`; a breaking change gets `/v2`                                                      |
| Media type     | `application/vnd.api+json`                                                                                      |
| Resource types | plural, kebab-case: `service-accounts`, `webhook-deliveries`                                                    |
| Members        | camelCase: `displayName`, `expiresAt`; timestamps ISO 8601 UTC                                                  |
| IDs            | `createId` with a prefix (`usr_…`); never sequences                                                             |
| Lists          | cursor pagination profile: `page[size]` (default 50, max 200), `page[after]`, `page[before]`, `links.next`      |
| Filters        | `filter[<field>]=a,b` (equality, comma = in); `filter[search]` only where declared                              |
| Sorting        | `sort=name,-createdAt` on declared fields                                                                       |
| Includes       | `include` of declared relationships, one level deep; `fields[<type>]` everywhere                                |
| State changes  | `PATCH` of an attribute (`status: deactivated`); the event type follows (`user.deactivated`)                    |
| Commands       | `POST /<resources>/{id}/<verb>` (`/invitations/{id}/resend`), returning a resource document                     |
| Concurrency    | strong `ETag` on every resource; `PATCH` and `DELETE` of configuration require `If-Match` (412)                 |
| Retries        | `Idempotency-Key` on every `POST` that creates something                                                        |
| Secrets        | returned once, in `meta.secret` of the `201` response                                                           |
| Errors         | JSON:API `errors` with `status`, `code` (the `FundusError` code), `title`, `detail`, `source.pointer`           |
| Not found      | a missing resource and a denied one are both `404`                                                              |
| Rate limits    | `429` with `Retry-After`, `RateLimit` and `RateLimit-Policy` headers                                            |
| OpenAPI        | 3.1, from `defineRouteMeta` of each route; served at `/_openapi.json`, snapshot `openapi/v1.json` checked in CI |
| SDK            | one hand-written `<slug>-sdk` on `openapi-typescript` types and `openapi-fetch`, React hooks in `/react`        |

Exceptions are documented in the OpenAPI document: the platform's
authorisation API (`/authz/*`, plain JSON), protocol endpoints with their own
standards (OIDC, OAuth, SSE, health, version) and product
protocols such as MCP.

## Frontends

Every frontend app, the host `module-platform` and each product remote
`module-<slug>`, has a Storybook with one story per route
([G-0018](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0018-route-stories-with-mocked-apis.md);
set-up in the README of `@funduslabs/storybook`):

- The app's API is mocked with MSW handlers in `src/testing/`, built from
  fixtures with the service's rules. Stories name them in
  `parameters.mockApi.handlers`; Storybook, Vitest and end-to-end tests use
  the same handlers.
- `src/routes.stories.tsx` (title `Routes/…`) holds a story per route: a
  remote's through `ModuleRoutesStory`, the host's through its real router.
- Tests render every story with axe and assert
  `uncoveredRoutes(router, storyPaths)` is `[]`; a request below `/api/`
  that no handler answers fails.
- End-to-end tests open a built Storybook at `iframe.html?id=<story-id>`.

## Services

([ADR G-0013](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0013-code-first-services.md).) Every `apps/service-<slug>` follows these rules; packages
should follow them too.

- **Code first.** zod schemas written by hand in the modules
  (`modules/<module>/schemas/`) are the source of validation and types. No
  contract generator, no `src/generated/`.
- **Nitro file routing.** One file per operation in `src/routes/`
  (URL-shaped names such as `[id].patch.ts` only there), with
  `defineHandler` and the input readers of `@funduslabs/server`
  (`readValidatedPath`, `readValidatedQuery`, `readValidatedHeaders`,
  `readValidatedRequestBody`) on the zod schemas.
  Operation-independent steps (request id, access log, error hand-over) are
  Nitro `middleware/`; the steps that depend on the operation (servers and
  tenant, authentication, rate limits, `Idempotency-Key`) are route
  middleware on the handler; permissions are checked in services; errors go
  through Nitro's `errorHandler`. Health and version are routes like any
  operation. No catch-all and no dispatcher of our own.
- **OpenAPI.** `experimental.openAPI` with `openAPI.production: "runtime"`;
  every route declares `defineRouteMeta({ openAPI: { operationId, tags,
  parameters, requestBody, responses, security, "x-fundus-permission",
  "x-fundus-events" } })` as literals (references to zod schemas become
  `undefined`), so schemas are written twice, as zod and as OpenAPI. CI
  exports `/_openapi.json` to `openapi/v1.json` and fails on a diff;
  responses are validated against zod in the test configuration. Every
  operation that changes state (any method but `GET`, `HEAD`, `OPTIONS`)
  lists the events it may write in `x-fundus-events`, `[]` when it changes
  no state of a tenant; the contract tests fail otherwise.
- **Layers.** `route handler → service → repository / client → mapper`;
  every function takes `(context, input)`. Only repositories touch tables.
- **Testing.** No unit tests. Black-box Cucumber features through the public
  API (`features/<tag>/<operationId>.feature`), infrastructure in
  Testcontainers (`GenericContainer`), the service as a real process.
  Tests import nothing from `src/`. Gate: every operation × every
  documented status of `/_openapi.json` hit by a scenario. Every service
  runs the contract test suite of `@funduslabs/testing` (its `contract/`
  features and `checkContractCoverage`). Line
  coverage (`NODE_V8_COVERAGE` + `c8`) is reported, not a gate. Time-based
  behaviour uses durations from `fundus.config.yaml`, never a test clock.
- **Code.**
  - One export per file, named like the file; re-export-only `index.ts`
    files and the default export of Nitro files (routes, middleware,
    plugins, `errorHandler`) are the exceptions.
  - Types and interfaces in `interfaces/` folders.
  - Functions only; classes only where a library requires one.
  - More than three parameters become one typed input object; no boolean
    parameters (split the function).
  - camelCase functions, variables and folders (URL-shaped names only in
    `routes/`); PascalCase types. Folder names: `services`, `repositories`,
    `mappers`, `schemas`, `interfaces`, `tables`, `clients`, `middlewares`.
  - JSDoc on every function, type, interface member and constant.
  - Small functions, readable over clever; no runtime dependency unless it
    is really needed.

## Releases

- Every change to a published package needs a changeset (`pnpm changeset`).
- Semantic versioning. Changes to integration contracts (see architecture) are major;
  an optional field that consumers may ignore is minor when the contract's ADR
  says so ([ADR 0013](./decisions/0013-pseudonymization-and-the-pseudonymous-actor.md)).
- Packages are published to the private GitHub Packages npm registry
  (`https://npm.pkg.github.com`, owner `funduslabs`) for now; every published
  package sets `publishConfig.registry` to it. Public npm comes later.
- `.github/workflows/release.yml` runs on every push to `main`: it runs the CI
  checks (`ci.yml`, including the Cucumber features), publishes every public
  package whose version is not on the registry yet (`pnpm release`, which
  skips packages still at `0.0.0`), then `changesets/action` opens or updates
  the "chore(release): version packages" PR from the pending changesets
  (`pnpm changeset:version`). Merging that PR publishes its versions, even if
  new changesets have landed on `main` in the meantime.
- The workflow dispatches CI on the version PR (pushes made with `GITHUB_TOKEN`
  start no `pull_request` runs; the one GitHub shows as "approval required"
  can be ignored). CI skips the Cucumber features on version PRs; merge once it
  is green. The full checks run again on `main` before anything is published.
- The workflow authenticates with `GITHUB_TOKEN` (`packages: write`). Packages
  are linked to this repository through their `repository` field; other
  repositories of the organisation need read access to each package
  ("Manage Actions access" in the package settings) to install it from Actions.
- Consumers add an `.npmrc` and pass a token with `read:packages`
  (`GITHUB_TOKEN` with `packages: read` in Actions, a classic personal access token
  locally):

  ```ini
  @funduslabs:registry=https://npm.pkg.github.com
  //npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
  ```
