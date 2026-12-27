# Contributing

Thank you for helping. Anyone can open a pull request, without an issue first. For a large change, an issue saves you work: we
can tell you early whether it fits. This repository takes the platform and code that more than one product can use; a product
lives in its own repository (`fundus-<slug>`).

Your contribution is made under the [Apache-2.0 licence](./LICENSE) of this repository. There is nothing to sign.

**Found a vulnerability?** Do not open an issue or a pull request. Report it privately on GitHub: tab **Security**, then
**Report a vulnerability**.

## Make a change

1. Install Node.js (version in `.nvmrc`), pnpm, Docker and [mise](https://mise.jdx.dev). Then run `mise install` and
   `pnpm install`.
2. Create a branch from `next`, named `feat/…`, `fix/…` or `chore/…`. CI rejects a pull request from these branches to
   `main`.
3. Make the change, with tests. A new or changed shared package follows `.agents/skills/shared-package/SKILL.md`.
4. Describe it in the README of the app, package or setup it touches.
5. Add a changeset (`pnpm changeset`) for every change to a published package: `patch` for a fix, `minor` for a feature or a
   breaking change. While the version is below 1.0.0, `major` is not allowed.
6. Write every commit message and the title of the pull request as a
   [Conventional Commit](https://www.conventionalcommits.org/). The scope is the folder name of the app or package you changed
   most, for example `feat(ui): …`. A breaking change has a `!` before the colon.
7. Run `pnpm check:smoke` and `pnpm check:commits origin/next HEAD`. Git hooks run a part of these checks when you commit and
   push.
8. Open the pull request to `next`, the default branch.

## What happens next

- **CI:** for a pull request from a fork, a maintainer reads the changes and then starts CI. Every check must be green. Service
  tests run only their smoke scenarios here; all of them run before a release.
- **Review:** a maintainer approves the pull request. It is merged by rebase, so each of your commits ends up in the history.
- **Release:** your change ships with the next release, which a maintainer starts when it is time. All packages, images and
  charts get the same version.

## Branches

| Branch | Holds                       | Pull requests                                                              |
| ------ | --------------------------- | -------------------------------------------------------------------------- |
| `next` | The next release            | All, except releases and hotfixes                                          |
| `main` | The newest released version | Releases (`release/…`) and hotfixes (`hotfix/…`), which maintainers create |

Hotfixes are for vulnerabilities, lost or exposed data, and a sign-in or installation that is broken without a workaround.
They are released right after they are merged. Only the newest release gets fixes.

Renovate updates the dependencies, so please do not open pull requests that only raise versions.
