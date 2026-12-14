# @funduslabs/pseudonymization

## 0.1.2

### Patch Changes

- 87950ac: Products are enabled per tenant instead of licensed. A product is either enabled for a tenant or not, without plans, trials, limits or end dates; a product that is not enabled answers `404` (exactly like one that does not exist) and none of its permissions is granted, also to the owner and to other services.

  - `service-platform`: the table `registry_enabled_product` replaces `registry_license` (a migration turns every license that gives access into an enabled product and drops the rest). A platform without `platform.operators` enables every installed product for every tenant at each start (`product.enabled`). The endpoints `/organization/licenses` and `/tenants/{id}/licenses`, the license sweeper with its policy and the nine `license.*` events are gone; so are `platform.licensing`, `platform.durations.licenseSweep` and `plans` and `defaultPlan` of a product (a leftover key stops the start). The proxy and the module files answer `404` instead of `403 product_not_licensed`; `409 product_not_licensed` of the permission assignments is `409 product_not_enabled`. `GET /organization/products` returns `enabled` for each product, all products to the owner and the admins and only the usable ones to everybody else, with `filter[enabled]` instead of `filter[licensed]` and no `include`. A product that is not enabled still receives the platform's `user.deleted` (it keeps its data for a while) and no other event. Operators have no endpoint to enable or disable a single product until the operator endpoints are built.
  - `authz`: the SpiceDB relation `licensed_<namespace>` of `tenant` is `enabled_<namespace>`.
  - `platform-sdk`: `licenses`, `License`, `LicenseFilter`, `LicensesResource`, `useLicense` and `useLicenses` are gone, with the license operations of the generated types.
  - `testing`: the fake platform and its steps know a product that is enabled or not instead of a license (`addOrganization(enabled)`, `setProductEnabled`, `isProductEnabled`); its proxy answers `404` for a product that is not enabled.
  - `pseudonymization`: the documentation no longer names the removed license event.
  - `module-platform`: the products page shows each product as enabled or not enabled, read-only.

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
