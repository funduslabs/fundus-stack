---
name: architecture-decision
description: Record a local architecture decision (ADR) in fundusstack's docs/decisions/. Use before changing an integration contract or any decision that affects more than one package here. Decisions that apply to more than one repository (licensing, repository model, tooling, release process) are global ADRs in the workspace repository; product-only decisions go into the product repository.
---

# Architecture decision

## When an ADR is required

- Changing `FundusEvent`, `Principal`, `Session`, `AuthMethod` or `FundusError`.
- Choosing a technology for the shared packages or platform apps (auth backend, web framework).

Not here: repository tooling, licensing, the repository model, the release
process or a technology every product must use. Those are global ADRs
(`G-NNNN`) in the `workspace` repository; follow its `architecture-decision`
skill.

ADRs here are public: describe decisions technically, without customer,
commercial or Cloud-internal details.

## Steps

1. Take the next free number from `docs/decisions/README.md` (numbers of
   ADRs moved to the workspace stay taken).
2. Create `docs/decisions/NNNN-<kebab-title>.md` with:
   - Title `# NNNN: <Title>`, then `Status` (`proposed` / `accepted` /
     `superseded by NNNN`) and `Date`.
   - **Context**: the problem and constraints (corporate requirements count: SSO,
     self-hosting, multi-tenancy, auditability).
   - **Decision**: what we do, stated plainly.
   - **Consequences**: what gets easier, what gets harder, migration needed.
   - **Alternatives considered** when there was a real choice.
3. Add the row to `docs/decisions/README.md`.
4. Link the ADR from the docs it affects (`docs/architecture.md`, package READMEs).
5. Leave the status `proposed` unless the decision was explicitly agreed.

## Done when

- The ADR exists, is indexed and linked, and `pnpm format:check` passes.
