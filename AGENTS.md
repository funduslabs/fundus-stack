# AGENTS.md

Entry point for anyone, human or coding agent, who works in this repository.

## What this is

`fundus-stack` is the stack repository of Fundus. It holds the **platform**, the core every Fundus product runs
on (the host `app-platform` and the service `service-platform`), and the **shared packages** that products
build on: errors, configuration, logging, IDs, events, identity, authorisation, secrets, the module SDK and
the UI building blocks. Products live in their own repositories (`fundus-<slug>`) and use the published
versions of these packages. Overview: [README.md](./README.md).

## Layout

| Path                                 | Contents                                                                                                                                                                                      |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `apps/app-platform`                  | The Module Federation host that loads the module of every product                                                                                                                             |
| `apps/service-platform`              | The platform service: its features, migrations and OpenAPI document                                                                                                                           |
| `apps/service-proxy`                 | The entry point of every request: routing, CORS, rate limits and the way out                                                                                                                  |
| `extensions/`                        | Open-source extensions of the platform: `service-smtp-mail`, the SMTP mail service                                                                                                            |
| `packages/`                          | The four shared packages, each with a README that lists its paths and exports                                                                                                                 |
| `tooling/`                           | Development packages used only here: `build`                                                                                                                                                  |
| `deploy/`                            | `compose/`: the platform for local development; `charts/`: the umbrella chart `fundus-platform` and the charts of `app-platform`, `service-platform`, `service-proxy` and `service-smtp-mail` |
| `scripts/`                           | Scripts of the root `package.json` and the CI workflows                                                                                                                                       |
| `.docs/`                             | Documentation for those who build on the platform, e.g. the host's extension points                                                                                                           |
| `.agents/skills/`                    | Agent skills; `.claude/skills` is a symbolic link to it                                                                                                                                       |
| `.changeset/`, `.github/`, `.husky/` | Pending changesets, CI workflows, Git hooks                                                                                                                                                   |

## Commands

```bash
mise install                       # the command-line tools of mise.toml (gitleaks, oasdiff, helm, …)
pnpm install
pnpm check:push                    # OpenAPI, format, lint, secrets, shell and YAML, types, tests, build (pre-push hook and CI, needs Docker)
pnpm check                         # check:push, then the Cucumber features, the database tests and the module tests (CI, for a release and a hotfix)
pnpm check:smoke                   # check:push, the smoke tests and the module tests (CI, for a pull request to next)
pnpm check:commits <base> <head>   # message, scope, secrets, changesets, migrations and breaking changes of every commit
pnpm scan:dependencies             # Trivy over the installed dependencies and the packages inside the image library, as CI runs it (needs online databases)
pnpm test:smoke                    # the features of the services tagged @smoke, a quick check while developing (needs Docker)
pnpm test:features                 # Cucumber features of the services (needs Docker)
pnpm test:database                 # database tests of the services, policy 06 § 6.6 (needs Docker)
pnpm test:modules                  # Playwright module tests against the built Storybook of each app
pnpm openapi:export                # after a change to route metadata: rewrite apps/service-platform/openapi/v1.json
pnpm format                        # oxfmt
pnpm lint                          # oxlint
pnpm test:lint-rules               # tests of the rules of scripts/oxlintPlugin.ts and the check of the migrations
pnpm knip                          # unused files, exports, dependencies
pnpm storybook                     # Storybook of the module SDK on port 6006
pnpm changeset                     # record a change to a published package: patch or minor, never major below 1.0.0
pnpm changeset:version             # raise the version of everything and write the changelogs (release:start does it; you only for a hotfix)
pnpm release:start                 # owners only: open the pull request that releases next to production, or update it after a fix
```

Dependency versions live in the `catalog:` of `pnpm-workspace.yaml`. `pnpm install` takes no version younger
than 3 days, except of `@fundusstack/*`, and fails on a dependency with an install script until
`pnpm-workspace.yaml` lists it under `onlyBuiltDependencies` (its script runs) or `ignoredBuiltDependencies`
(it does not). Renovate takes its settings from the preset of the workspace repository. Packages export `src/`
directly, so no build is needed for development or tests.

## Branches and releases

- `next` is the default branch: create every branch from it and open every pull request to it. `main` holds what customers
  have and changes only through releases (`release/<version>`, created from `next`) and hotfixes (`hotfix/<summary>`,
  created from `main`). How to contribute: [CONTRIBUTING.md](./CONTRIBUTING.md).
- An owner releases with `pnpm release:start`: it creates `release/<version>` and its pull request to `main`. Every test runs
  there, and merging it publishes. When a test fails, merge the fix into `next` and run the command again.
- Pull requests to `main` are merged with a merge commit, so `next` and `main` share their commits; those to `next` by rebase.
- Everything here has one version: packages, deployables, extensions, tooling and charts. A new package starts with the version
  the others have.
- A changeset is `patch` for a fix and `minor` for a feature or a breaking change. While the version is below 1.0.0, `major` is
  not allowed: `check:commits` rejects it.

| Workflow         | Runs                                                         | Does                                                                                |
| ---------------- | ------------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| `ci.yml`         | Pull requests, pushes to `next`, and called by `release.yml` | The checks: smoke tests for `next`, every test for `main`                           |
| `release.yml`    | Every push to `main`                                         | Every test again, then publishes, tags, and brings `main` back into `next`          |
| `merge-back.yml` | Started by an owner                                          | Moves `next` to a merge of `main` whose conflicts were resolved on a branch         |
| `scan.yml`       | Every day                                                    | Scans the published images and the dependencies of `main` for known vulnerabilities |

A failed publication or scan opens an issue for the owners in `.github/CODEOWNERS`.

## Where the rules live

The binding rules for development (layout, version control, CI, dependencies, testing, code style, HTTP
APIs, security, observability, documentation) and the architecture of the platform are in the
documentation vault of the internal `workspace` repository, not here. In a `workspace` checkout this
repository is `repositories/fundus-stack`: start at the `AGENTS.md` of the checkout's root, read the
architecture overview of the platform and the policy chapter that covers your change before you make it.

The code does not yet match that architecture everywhere. Where a README here describes the code as it is
and the vault describes something else, the vault is the target; change the code towards it, not the vault
towards the code.

## Rules of this repository

- Logic that more than one product can use (sign-in, permissions, secrets, events, connectors, UI building
  blocks, …) is a shared package here, even if only one product needs it today. Only the domain logic of one
  product lives in that product's repository. Look for an existing package first and extend it.
- Shared packages contain no product-specific logic; the product passes in configuration, callbacks or
  adapters. Products use a package only through its public import paths (`exports`, one file directly in `src/` each).
- Only open-source code lives here. Open-source code never contains, names or checks for a Cloud-only
  extension or a licence.
- Build product UIs from `@fundusstack/module-sdk/components`. A missing component is added there, presentational and with a story.
- Code, comments, documentation and commit messages are in English.
- **The code here is open source** and the repository is public. No customer names, interview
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
