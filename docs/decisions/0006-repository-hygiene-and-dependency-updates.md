# 0006: Repository hygiene and dependency updates

- Status: accepted
- Date: 2026-11-27

## Context

The stack grows fast across many repositories (ADR 0005), and large
organisations judge it partly by its supply chain. Unused code and
dependencies, drifting `package.json` files, broken published packages and
stale or vulnerable dependencies must be caught automatically, not in review.

## Decision

Extends the tooling of ADR 0001. Every Fundus repository uses:

- **knip** (`pnpm knip`): unused files, exports and dependencies.
- **sherif** (`pnpm sherif`): monorepo consistency of `package.json` files.
- **publint** (`pnpm publint`): checks each published package as it would be
  packed (`pnpm pack`, so `publishConfig` applies), after the build.
- **Snyk**, through its GitHub integration (no workflow, no token in the
  repository): scans dependencies daily and adds a Snyk check to every pull
  request. Snyk's own fix and upgrade pull requests are turned off, because
  Renovate owns dependency updates.
- **Renovate** (`renovate.json`): dependency updates, including the pnpm
  `catalog:` and GitHub Actions (pinned to digests). Updates wait three days
  after release, then **merge automatically once all checks are green**.
  Renovate verifies the checks itself (`platformAutomerge: false`), so a
  missing branch protection rule cannot merge a red PR.
- **Conventional Commits**, checked by **commitlint**
  (`@commitlint/config-conventional`): every commit message and every pull
  request title (the squash commit) follows `type(scope): summary`.
- **Git hooks with husky** (installed by `pnpm install`):
  - `pre-commit`: lint-staged runs `oxlint --fix` and `oxfmt` on staged files.
  - `commit-msg`: commitlint checks the message.
  - `pre-push`: the full `pnpm check`.

knip, sherif and publint are part of `pnpm check` and CI. CI also runs
commitlint on the commits and the title of every pull request, because hooks
can be skipped with `--no-verify`. Renovate writes Conventional Commits too.

## Consequences

Dependency updates need no manual work while CI is green; CI is the gate, so
it must stay meaningful. "All checks" includes the Snyk check, so an update
that adds a known vulnerability is not merged. Red Renovate PRs stay open for
a person to fix.
