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

There are four packages, and new code almost always belongs to one of them:

| Package        | For                                                                                           |
| -------------- | --------------------------------------------------------------------------------------------- |
| `platform-sdk` | What services and browsers both need, and the client of the platform. Never imports `node:`   |
| `module-sdk`   | What a module in the browser is built with, components included, and its build and test tools |
| `server-sdk`   | What a service runs on, in Node.js                                                            |
| `testing-sdk`  | How a service is tested                                                                       |

`module-sdk` and `server-sdk` depend on `platform-sdk`, `testing-sdk` on `platform-sdk` and `server-sdk`. Nothing goes the
other way, except that the tests of `server-sdk` use `testing-sdk`.

## New import path

A capability of its own is an import path of its package, such as `@fundusstack/server-sdk/mail`.

1. Put the code in `src/modules/<path>/`. Modules of a package may import each other by relative paths, but not in a circle.
   There are no modules inside modules.
2. Write the entry file `src/<path>.ts`, which only exports.
3. Name it in `exports` and `publishConfig.exports` of `package.json` and in `entry` of `tsdown.config.ts`.
4. Put the tests in `test/<path>/`, importing the code by its public path.
5. Add a section to the README of the package.

## New package

Only when none of the four fits, and after an owner agreed.

1. Copy the files at the root of `packages/server-sdk`; the package name follows the folder name.
2. Keep from the copy: `"type": "module"`, `exports` → `./src/<path>.ts`, `publishConfig.exports` →
   `./dist/<path>.{js,d.ts}`, `publishConfig.registry`, `publishConfig.access: public`, the `version` that every package has, `files: ["dist"]`, `license: Apache-2.0`,
   `repository.directory`, the scripts `build` (tsdown), `typecheck`, `test` and `publint`.
3. Add external dependencies to the `catalog:` in `pnpm-workspace.yaml` first.
4. Write a README that says what the package is for and lists its exports.
5. Add the package to the package table in the root `README.md`.
6. Tell an owner of the organisation: before the first release with the package, they publish it once by hand and let
   npm trust `release.yml` for it.

## Changing a package

- Export everything public from the entry file of its path; nothing else is public API.
- Write tests for every exported function.
- Keep the README of the package in step with its exports.
- Add a changeset (`pnpm changeset`): patch for fixes, minor for additions and breaking changes, and `!` in the
  commit message of a breaking change. While the version is below 1.0.0, `check:commits` rejects `major`.

## Done when

- `pnpm check` passes.
- The README of the package lists the new or changed exports.
- A changeset names the package. Products see the change only after it is released.
