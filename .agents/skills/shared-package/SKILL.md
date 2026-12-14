---
name: shared-package
description: Create or extend a shared building block in packages/ (core, auth, ui or a new @funduslabs/* package). Use whenever you are about to build something another Fundus project could reuse (login, SSO, roles, approvals, policies, secrets, connectors, server or database setup, UI building blocks), even if only one product needs it today, or when changing a shared package.
---

# Shared package

Shared packages are what make Fundus a stack. They must stay small, stable
and free of product-specific logic.

## Decide where it goes

| It is about                                           | Package                                                          |
| ----------------------------------------------------- | ---------------------------------------------------------------- |
| Errors, results, IDs, config, logging, event envelope | `@funduslabs/core`                                               |
| Identity, sessions, login methods, permissions        | `@funduslabs/auth`                                               |
| React components shared by product UIs                | `@funduslabs/ui`                                                 |
| A new concern (HTTP server, DB, events transport...)  | new package; check the "planned" table in `docs/architecture.md` |

**Classify the edition first** (ADR G-0004): only open-source building blocks
live in this repository. **Is it reusable?** A generic capability (see "Reusable code becomes a
module" in `AGENTS.md`) is a module even with a single user today. Only a
product's own domain logic stays in that product's repository. Reusable but
confidential or Cloud-only code goes to a private module of the organisation instead.

Respect the dependency direction: `ui` → `auth` → `core`. `core` has no
internal dependencies. A shared package never depends on a product.

## New package

1. Copy `packages/auth` as a starting point; rename to `@funduslabs/<name>`.
2. Keep: `"type": "module"`, `exports` → `./src/index.ts`, `publishConfig.exports`
   → `./dist/index.{js,d.ts}`, `publishConfig.registry` → `https://npm.pkg.github.com`,
   `files: ["dist"]`, `license: Apache-2.0`,
   `repository.directory`, scripts `build`/`typecheck`/`test`.
3. Add external dependencies to the `catalog:` in `pnpm-workspace.yaml` first.
4. Add the package to the building-blocks table in `docs/architecture.md`.

## Changing a package

- Export everything public from `src/index.ts`; nothing else is public API.
- Write tests for every exported function.
- Changing an integration contract (`EventEnvelope`, `Principal`, `Session`,
  `AuthMethod`, `FundusError`)? Use the `architecture-decision` skill of the `workspace` repository first.
- Add a changeset (`pnpm changeset`): patch for fixes, minor for additions,
  major for breaking changes.

## Done when

- `pnpm check` passes.
- README of the package lists the new exports.
- Changeset added. Products only see the change after it is released (ADR G-0005).
