# Contributing

1. **Building a product?** Products live in their own repositories
   (`fundus-<slug>`). This repository only takes code that more than one
   product needs.
2. **New shared building block?** Follow `.agents/skills/shared-package/SKILL.md`.
3. Follow [docs/conventions.md](./docs/conventions.md) for naming, events and permissions.
4. Write commit messages and the pull request title as
   [Conventional Commits](https://www.conventionalcommits.org/)
   (`feat(ui): …`). Git hooks lint staged files on commit, check the message,
   and run `pnpm check:push` on push,
   which needs Docker and the tools of `mise.toml` (`mise install`).
5. Run `pnpm check` and `pnpm check:commits main HEAD` before opening a pull request. Dependency updates come from
   Renovate and merge automatically when CI is green.
6. Add a changeset (`pnpm changeset`) for every change to a published package.
7. Changes to integration contracts get an ADR in the `workspace` repository, in
   `docs/products/fundusstack/decisions/`; this repository has no ADRs of its own.
