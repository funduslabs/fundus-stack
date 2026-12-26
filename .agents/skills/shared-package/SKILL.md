---
name: shared-package
description: Create or change a shared package in packages/. Use whenever you are about to build something another Fundus product could reuse (sign-in, permissions, approvals, secrets, connectors, server or database setup, events, UI building blocks), even if only one product needs it today, or when changing a shared package.
---

# Shared package

Shared packages are what every Fundus product is built with. They stay small, stable and free of
product-specific logic. The rules for packages (folder names, package names, `private`, `publishConfig`,
folders inside a package, changesets) are in the policies of the internal `workspace` vault, chapters 01, 02
and 03; read them before you start.

## Decide where it goes

1. **Is it reusable?** A capability that another product could use is a shared package, even with a single
   user today. Only the domain logic of one product stays in that product's repository.
2. **Is it open source?** Only open-source code lives in this repository. Code that is Cloud-only belongs to
   the Cloud repository; open-source code never names or checks for it.
3. **Does a package already cover it?** Read the package table in `README.md` and the README of the closest
   package. Extend an existing package rather than writing a second one.

A shared package never depends on a product or on an app of this repository.

## New package

1. Copy a small package such as `packages/authz` and rename the folder; the package name follows the folder
   name.
2. Keep from the copy: `"type": "module"`, `exports` → `./src/index.ts`, `publishConfig.exports` →
   `./dist/index.{js,d.ts}`, `publishConfig.registry`, `publishConfig.access: public`, the `version` that every package has, `files: ["dist"]`, `license: Apache-2.0`,
   `repository.directory`, the scripts `build` (tsdown), `typecheck`, `test` and `publint`.
3. Add external dependencies to the `catalog:` in `pnpm-workspace.yaml` first.
4. Write a README that says what the package is for and lists its exports.
5. Add the package to the package table in the root `README.md`.
6. Tell an owner of the organisation: before the first release with the package, they publish it once by hand and let
   npm trust `release.yml` for it.

## Changing a package

- Export everything public from `src/index.ts`; nothing else is public API.
- Write tests for every exported function.
- Keep the README of the package in step with its exports.
- Add a changeset (`pnpm changeset`): patch for fixes, minor for additions and breaking changes, and `!` in the
  commit message of a breaking change. While the version is below 1.0.0, `check:commits` rejects `major`.

## Done when

- `pnpm check` passes.
- The README of the package lists the new or changed exports.
- A changeset names the package. Products see the change only after it is released.
