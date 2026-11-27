# Conventions

## Naming

| Thing                     | Pattern                                 | Example                                    |
| ------------------------- | --------------------------------------- | ------------------------------------------ |
| Project slug              | kebab-case                              | `access-reviews`                           |
| Product name              | `Fundus <Name>`                         | Fundus Access Reviews                      |
| Product repository        | `fundus-<slug>`                         | `funduslabs/fundus-access-reviews`         |
| Product id / event source | `fundus-<slug>`                         | `fundus-access-reviews`                    |
| Deployable app            | `apps/<slug>-<part>` (product repo)     | `apps/mcp-gateway-proxy`                   |
| Product library / SDK     | `packages/<slug>-<part>` (product repo) | `packages/audit-sdk` → `@fundus/audit-sdk` |
| Shared package            | `packages/<name>` (this repo)           | `packages/auth` → `@fundus/auth`           |
| Event type                | `<snake_resource>.<past_tense>`         | `access_review.completed`                  |
| Permission                | `<snake_resource>:<action>`             | `audit_log:export`                         |
| ID prefix                 | short, lowercase                        | `evt_…`, `usr_…`, `rev_…`                  |

## Packages

- ESM only, `"type": "module"`, TypeScript source in `src/`.
- Inside a repo, `exports` point at `src/*.ts`, so apps and tests use the
  source directly with no build step. `publishConfig.exports` points at `dist/`
  for npm; pnpm swaps them on publish.
- Libraries build with `tsdown`, test with `vitest`, typecheck with `tsc --noEmit`.
- Shared dependency versions live in the `catalog:` of `pnpm-workspace.yaml`.
  Reference them as `"react": "catalog:"`, packages of the same repository as
  `"workspace:^"`, shared packages from another repository by their published
  npm version (ADR 0005).
- Every repository uses the same tooling (pnpm, Turborepo, TypeScript, oxlint,
  oxfmt, Vitest, Changesets) and the same `pnpm check`.

## Code

- Linting with oxlint (`pnpm lint`), formatting with oxfmt (`pnpm format`).
- Throw `FundusError` with a code for errors that cross a boundary; return
  `Result` for expected failures.
- Every state change emits a `FundusEvent`.
- Code, comments, docs and commit messages in English (international open source).

## Releases

- Every change to a published package needs a changeset (`pnpm changeset`).
- Semantic versioning. Changes to integration contracts (see architecture) are major.
