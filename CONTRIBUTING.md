# Contributing

1. **Building a product?** Products live in their own repositories
   (`fundus-<slug>`). This repository takes the platform and code that more
   than one product can use.
2. **New or changed shared package?** Follow `.agents/skills/shared-package/SKILL.md`.
3. Write commit messages and the pull request title as
   [Conventional Commits](https://www.conventionalcommits.org/) with the
   folder name of the changed app or package as the scope (`feat(ui): …`).
   Name the branch `feat/…`, `fix/…` or `chore/…`. Git hooks lint staged
   files on commit, check the message, and run `pnpm check:push` on push,
   which needs Docker and the tools of `mise.toml` (`mise install`).
4. Run `pnpm check` and `pnpm check:commits origin/main HEAD` before opening
   a pull request. Pull requests are merged by rebase once every check
   passes. Dependency updates come from Renovate.
5. Add a changeset (`pnpm changeset`) for every change to a published package.
6. Describe the change in the README of the app, package or setup it touches.
