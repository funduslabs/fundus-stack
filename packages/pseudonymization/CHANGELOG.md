# @funduslabs/pseudonymization

## 0.1.1

### Patch Changes

- Updated dependencies [3538908]
- Updated dependencies [db9e013]
  - @funduslabs/core@0.1.1
  - @funduslabs/secrets@0.3.0

## 0.1.0

### Minor Changes

- c21730f: Add `@funduslabs/pseudonymization` (ADR 0013): random `psn_…` pseudonyms per tenant and product with an encrypted mapping (`createPseudonym`, `isPseudonym`, `pseudonymousActor`), the mapping and erasure journal tables (`pseudonymMigrationSql`, `erasureJournalMigrationSql`), and `createPseudonymizer` with `assign`, `reidentify` (only with an approved, unused four-eyes approval of `@funduslabs/approvals`; emits `<event_prefix>.pseudonym_reidentified`), `forget` on `user.deleted`, key rotation (`startKeyRotation`, `rotateKeys`), `replayErasureJournal` after a restore and a resumable tenant purge (`purgeTenant`, `finishTenantPurge`). Tenant keys come from the key store through `@funduslabs/secrets` (`createSecretPseudonymKeys`); the erasure journal lives outside the product database's backups (`createSqlErasureJournal`).

### Patch Changes

- Updated dependencies [13d6446]
  - @funduslabs/secrets@0.2.0
