# Contributing

1. **Building a product?** Products live in their own repositories
   (`fundus-<slug>`). This repository only takes code that more than one
   product needs.
2. **New shared building block?** Follow `.agents/skills/shared-package/SKILL.md`.
3. Follow [docs/conventions.md](./docs/conventions.md) for naming, events and permissions.
4. Run `pnpm check` before opening a pull request.
5. Add a changeset (`pnpm changeset`) for every change to a published package.
6. Changes to integration contracts or cross-cutting decisions get an ADR in `docs/decisions/`.
