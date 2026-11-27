# 0005: One repository per product

- Status: accepted
- Date: 2026-11-27
- Amends: [0001](./0001-repository-tooling.md) (one monorepo for everything)
- Amended by: [0008](./0008-platform-and-module-federation.md) (fundusstack ships the platform apps;
  private products and Fundus Cloud get their own repositories)

## Context

Fundus releases products one at a time. Each product should be found,
starred, adopted, forked and contributed to on its own, and become public
when it is released, not before. Corporates evaluating one product should not
have to understand all others.

## Decision

- **`fundusstack`** holds only the shared building blocks (`@fundus/*`
  packages), stack-wide conventions and ADRs.
- **Every product gets its own repository `fundus-<slug>`** with its apps,
  product SDKs, public docs and product ADRs. It is private while it is being
  built and becomes public with its first release.
- Planning, discovery and anything confidential live in a private
  repository of the organisation, never in `fundusstack` or a product repository.
- **Products consume shared packages as published npm versions** (semver),
  not via workspace links. For local development across repositories, link a
  sibling checkout with `pnpm link`. A product release requires the shared
  package versions it uses to be published.
- All repositories use the same tooling (ADR 0001) and the same `pnpm check`.

## Consequences

- Shared packages need a release (Changesets) before a product can rely on
  a change. This keeps contracts deliberate, but adds a step.
- Cross-repository changes (shared package + product) are two pull requests.
- Each product repository can go public independently.
- Tooling config is duplicated per repository and must be kept in sync;
  `@fundus/tsconfig` and the conventions here reduce the drift.

## Alternatives considered

- **One monorepo for everything:** atomic cross-product changes, but products
  cannot be released, made public or adopted independently.
- **Git submodules or workspace links across repositories:** no release step,
  but fragile CI and unclear versioning for outside users.
