# 0001: Repository tooling

- Status: accepted
- Date: 2026-11-27

## Context

Many products, shipped at a fast pace, sharing a growing set of packages.
Changes to shared packages must be visible in every product immediately, and
each package must still be publishable on its own.

## Decision

- **pnpm workspaces** with a version **catalog**: strict dependency
  isolation, one version per dependency.
- **Turborepo** for task orchestration and caching (`build`, `typecheck`, `test`).
- **TypeScript** everywhere, strict settings in `@fundus/tsconfig`.
- **Source-first internal packages**: `exports` point at `src/`, `publishConfig`
  at `dist/`. No build needed during development.
- **tsdown** for building libraries, **Vitest** for tests. The web app framework is decided with the first product UI.
- **oxlint** for linting and **oxfmt** for formatting (oxc toolchain, Rust-based, fast enough to run on every save and in CI).
- **Changesets** for versioning and changelogs of published packages.

## Consequences

Every Fundus repository (this one and each product repository, ADR 0005)
uses the same tooling and the same `pnpm check`, so moving between them costs
nothing. All packages version independently.
