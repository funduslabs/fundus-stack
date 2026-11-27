---
name: architecture-decision
description: Record an architecture decision (ADR) in docs/decisions/. Use before changing an integration contract, choosing a technology for the whole stack, or any decision that affects more than one package or product. Product-only decisions go into the product repository's docs/decisions/.
---

# Architecture decision

## When an ADR is required

- Changing `FundusEvent`, `Principal`, `Session`, `AuthMethod` or `FundusError`.
- Choosing a technology used across products (database, auth backend, web framework, queue).
- Changing repository tooling, licensing, the repository model or release process.

ADRs here are public: describe decisions technically, without customer,
commercial or Cloud-internal details.

## Steps

1. Take the next number from `docs/decisions/README.md`.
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
