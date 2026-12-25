# AGENTS.md

Entry point for anyone, human or coding agent, who works in this repository.

## What this is

`fundusstack` is the stack repository of Fundus. It holds the **platform**, the core every Fundus product runs
on (the host `app-platform` and the service `service-platform`), and the **shared packages** that products
build on: errors, configuration, logging, IDs, events, identity, authorisation, secrets, the module SDK and
the UI building blocks. Products live in their own repositories (`fundus-<slug>`) and use the published
versions of these packages. Overview: [README.md](./README.md).

## Layout

| Path                                 | Contents                                                                            |
| ------------------------------------ | ----------------------------------------------------------------------------------- |
| `apps/app-platform`                  | The Module Federation host that loads the module of every product                   |
| `apps/service-platform`              | The platform service: its features, migrations and OpenAPI document                 |
| `packages/`                          | Shared packages, each with a README that lists its exports                          |
| `tooling/`                           | Development packages used only here: `build`                                        |
| `deploy/`                            | `compose/`: the platform for local development; `charts/`: its Helm chart           |
| `scripts/`                           | Scripts of the root `package.json` and the CI workflows                             |
| `.docs/`                             | Documentation for those who build on the platform, e.g. the host's extension points |
| `.agents/skills/`                    | Agent skills; `.claude/skills` is a symbolic link to it                             |
| `.changeset/`, `.github/`, `.husky/` | Pending changesets, CI workflows, Git hooks                                         |

## Commands

```bash
mise install                       # the command-line tools of mise.toml (gitleaks, oasdiff, helm, …)
pnpm install
pnpm check:push                    # OpenAPI, format, lint, secrets, shell and YAML, types, tests, build (pre-push hook, needs Docker)
pnpm check                         # check:push, then the Cucumber features, the database tests and the module tests
pnpm check:smoke                   # check:push, the smoke tests and the module tests (CI, except on release/*)
pnpm check:commits <base> <head>   # message, scope, secrets, changesets, migrations and breaking changes of every commit
pnpm scan:dependencies             # Trivy over the installed dependencies and the packages inside the image library, as CI runs it (needs online databases)
pnpm test:smoke                    # the features of service-platform tagged @smoke, a quick check while developing (needs Docker)
pnpm test:features                 # Cucumber features of the services (needs Docker)
pnpm test:database                 # database tests of the services, policy 06 § 6.6 (needs Docker)
pnpm test:modules                  # Playwright module tests against the built Storybook of each app
pnpm openapi:export                # after a change to route metadata: rewrite apps/service-platform/openapi/v1.json
pnpm format                        # oxfmt
pnpm lint                          # oxlint
pnpm test:lint-rules               # tests of the rules of scripts/oxlintPlugin.ts and the check of the migrations
pnpm knip                          # unused files, exports, dependencies
pnpm storybook                     # Storybook of the UI package on port 6006
pnpm changeset                     # record a change to a published package
```

Dependency versions live in the `catalog:` of `pnpm-workspace.yaml`. `pnpm install` takes no version younger
than 3 days, except of `@fundusstack/*`, and fails on a dependency with an install script until
`pnpm-workspace.yaml` lists it under `onlyBuiltDependencies` (its script runs) or `ignoredBuiltDependencies`
(it does not). Renovate takes its settings from the preset of the workspace repository. Packages export `src/`
directly, so no build is needed for development or tests.

## Where the rules live

The binding rules for development (layout, version control, CI, dependencies, testing, code style, HTTP
APIs, security, observability, documentation) and the architecture of the platform are in the
documentation vault of the internal `workspace` repository, not here. In a `workspace` checkout this
repository is `repositories/fundusstack`: start at the `AGENTS.md` of the checkout's root, read the
architecture overview of the platform and the policy chapter that covers your change before you make it.

The code does not yet match that architecture everywhere. Where a README here describes the code as it is
and the vault describes something else, the vault is the target; change the code towards it, not the vault
towards the code.

## Rules of this repository

- Logic that more than one product can use (sign-in, permissions, secrets, events, connectors, UI building
  blocks, …) is a shared package here, even if only one product needs it today. Only the domain logic of one
  product lives in that product's repository. Look for an existing package first and extend it.
- Shared packages contain no product-specific logic; the product passes in configuration, callbacks or
  adapters. Products use a package only through its public API (`src/index.ts`).
- Only open-source code lives here. Open-source code never contains, names or checks for a Cloud-only
  extension or a licence.
- Build product UIs from the UI package. A missing component is added there, presentational and with a story.
- Code, comments, documentation and commit messages are in English.
- **The code here is open source**, even though the repository is private today. No customer names, interview
  notes, pricing, competitor analysis or other confidential information, and no text copied from the internal
  vault's strategy or discovery notes.

## Skills

| Skill            | Use when                                             |
| ---------------- | ---------------------------------------------------- |
| `shared-package` | Creating or changing a shared package in `packages/` |

## Definition of done

- `pnpm check` passes.
- The README of every changed package, app or setup describes the change.
- A changeset for every changed published package.
