# 0004: Open source and Fundus Cloud

- Status: accepted
- Date: 2026-11-27

## Context

Every Fundus product is published as open source, self-hosted and useful
standalone. Fundus Cloud offers the same products integrated with each other,
plus audit, compliance, additional login methods and SLAs. The public
repositories and the architecture must keep this split clean.

## Decision

1. **Public repositories contain the open-source edition only.** Everything
   in `fundusstack` and in the product repositories is Apache-2.0 and must be
   self-hostable and useful standalone.
2. **Cloud-only features are not built in public repositories.** Fundus Cloud
   is built on the published `@fundus/*` packages and the products' container
   images, in a private repository.
3. **Open-source code provides extension points instead of Cloud features:**
   - `AuthProvider` / `AuthMethod` (`@fundus/auth`): additional login methods plug in.
   - `FundusEvent` (`@fundus/core`): every state change is emitted; central
     audit and compliance features consume the events.
   - Further extension points are added via ADR when a product needs them.
     They are designed generically, useful for any self-hosted integration too.

## Consequences

- Open-source products stay small and focused; no feature flags or license
  checks for Cloud features in public code.
- Each planned shared package is classified before it is built: only
  open-source building blocks live in this repository.
- Changing an extension point is a breaking change for Cloud as well.

## Alternatives considered

- **Cloud features in the public repositories behind a license key** (open
  core in one repository): simpler development, but proprietary code in a
  public repository confuses contributors and the license story.
- **Purely commercial:** no reach in the open-source world, which is a core goal.
