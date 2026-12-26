# @fundusstack/pseudonymization

## 0.84.0

### Minor Changes

- Everything in the repository now has one version: every package, image and chart.

## 0.6.18

### Patch Changes

- Updated dependencies [54b0eff]
  - @fundusstack/core@0.21.0
  - @fundusstack/approvals@0.6.10
  - @fundusstack/secrets@0.15.4

## 0.6.17

### Patch Changes

- Updated dependencies [d94c2ce]
  - @fundusstack/core@0.20.0
  - @fundusstack/approvals@0.6.9
  - @fundusstack/secrets@0.15.3

## 0.6.16

### Patch Changes

- Updated dependencies [0c47665]
- Updated dependencies [ea9efee]
  - @fundusstack/core@0.19.0
  - @fundusstack/secrets@0.15.2
  - @fundusstack/approvals@0.6.8

## 0.6.15

### Patch Changes

- Updated dependencies [100783f]
  - @fundusstack/core@0.18.0
  - @fundusstack/approvals@0.6.7
  - @fundusstack/secrets@0.15.1

## 0.6.14

### Patch Changes

- Updated dependencies [6fe8b99]
- Updated dependencies [2267af1]
  - @fundusstack/core@0.17.0
  - @fundusstack/secrets@0.15.0
  - @fundusstack/approvals@0.6.6

## 0.6.13

### Patch Changes

- Updated dependencies [c1f727c]
  - @fundusstack/core@0.16.0
  - @fundusstack/approvals@0.6.5
  - @fundusstack/secrets@0.14.2

## 0.6.12

### Patch Changes

- Updated dependencies [3793c26]
  - @fundusstack/core@0.15.0
  - @fundusstack/approvals@0.6.4
  - @fundusstack/secrets@0.14.1

## 0.6.11

### Patch Changes

- Updated dependencies [f7db930]
- Updated dependencies [e097c6e]
  - @fundusstack/core@0.14.0
  - @fundusstack/secrets@0.14.0
  - @fundusstack/approvals@0.6.3

## 0.6.10

### Patch Changes

- Updated dependencies [a728840]
  - @fundusstack/core@0.13.0
  - @fundusstack/approvals@0.6.2
  - @fundusstack/secrets@0.13.1

## 0.6.9

### Patch Changes

- Updated dependencies [4f7a1a6]
  - @fundusstack/secrets@0.13.0

## 0.6.8

### Patch Changes

- Updated dependencies [7febcf6]
  - @fundusstack/secrets@0.12.0

## 0.6.7

### Patch Changes

- Updated dependencies [9e3c5cb]
  - @fundusstack/core@0.12.0
  - @fundusstack/secrets@0.11.2
  - @fundusstack/approvals@0.6.1

## 0.6.6

### Patch Changes

- Updated dependencies [04700ed]
  - @fundusstack/approvals@0.6.0

## 0.6.5

### Patch Changes

- Updated dependencies [1d11e96]
  - @fundusstack/core@0.11.0
  - @fundusstack/approvals@0.5.3
  - @fundusstack/secrets@0.11.1

## 0.6.4

### Patch Changes

- Updated dependencies [e1dd700]
  - @fundusstack/secrets@0.11.0

## 0.6.3

### Patch Changes

- 149fd9d: Document every parameter and return value of the exported functions and every property of the interfaces in
  JSDoc, and drop citations of old decisions from the comments. No change to the code.
- Updated dependencies [149fd9d]
  - @fundusstack/approvals@0.5.2
  - @fundusstack/core@0.10.4

## 0.6.2

### Patch Changes

- 40d734f: The erasure journal, journal replay, assignment, re-identification, key rotation, the approval check and `createPseudonymizer` are split into smaller functions, `lockSubject` takes one argument object, and the type assertion in the journal is gone (07 Code style § 7.7 (5), § 7.9 (1)). The API and its behaviour do not change.

## 0.6.1

### Patch Changes

- a4dccfd: Breaking for `@fundusstack/secrets`: names and types follow 07 Code style § 7.6 and § 7.7. Every exported interface and type is named `I<Name>` (`ISecretProvider`, `IResolvedSecret`, `IDataKeys`, `IOAuthTarget`, …); the arguments of a function are `I<Function>Args` (`DataKeysInput` → `ICreateDataKeysArgs`, …), and arguments several functions share have names of their own (`GrantInput` → `IGrantCall`, `DecryptSecretInput` → `IDecryptSecret`). Booleans: `ResolvedSecret.lease.renewable` → `isRenewable`, `RevokeGrantResult.revoked` → `isRevoked`, `OAuthTarget.issParameterSupported` → `isIssParameterSupported`, `allowLoopback` → `isLoopbackAllowed`. The OAuth `state` stores `isIssRequired` instead of `isr`, so an authorization started before the upgrade must be started again. `SecretError` and `KeyManagementError` are interfaces extending `IError`. The other packages and the platform follow the renames.
- Updated dependencies [a4dccfd]
  - @fundusstack/secrets@0.10.0

## 0.6.0

### Minor Changes

- 900e704: Breaking: names and types follow 07 Code style § 7.6 and § 7.7. Every exported interface and type is named `I<Name>` (`IPseudonymizer`, `IErasureJournal`, …); the arguments of a function are `I<Function>Args` (`PseudonymizerInput` → `ICreatePseudonymizerArgs`, `SqlErasureJournalInput` → `ICreateSqlErasureJournalArgs`, `RotateKeysInput` → `IRotateKeysArgs`, `StartKeyRotationInput` → `IStartKeyRotationArgs`, `ReidentifyInput` → `IReidentifyPseudonymArgs`); what several functions share has a name of its own (`SqlPseudonymKeysInput` → `IPseudonymKeyStore`, `PseudonymMigrationInput` → `IPseudonymMigration`). Results: `Erasure.deleted` is `isDeleted`, `KeyRotationProgress.done` is `isDone`. Constants are in UPPER_SNAKE_CASE, and interface properties are `readonly`.

### Patch Changes

- Updated dependencies [c863729]
  - @fundusstack/secrets@0.9.0

## 0.5.9

### Patch Changes

- 88b6131: Breaking for `@fundusstack/approvals`: names and types follow 07 Code style § 7.6 and § 7.7. Every exported interface and type is named `I<Name>` (`IApprovalRequest`, `IApprovalPolicy`, …), the arguments of each function are `I<Function>Args` (`ICreateApprovalRequestArgs`, …), the arguments shared by `approveApprovalRequest` and `rejectApprovalRequest` are `IApprovalRequestDecision`, and `ApprovalDecision.byRequester` is `isByRequester`. `pseudonymization` follows the renames.
- Updated dependencies [88b6131]
  - @fundusstack/approvals@0.5.0

## 0.5.8

### Patch Changes

- af86488: Use the renamed types of `@fundusstack/core` (`IEventEnvelope`, `IActor`, `ILogger` and the others of 07 Code style § 7.6). No change in behaviour.
- Updated dependencies [af86488]
- Updated dependencies [af86488]
  - @fundusstack/approvals@0.4.8
  - @fundusstack/core@0.10.0
  - @fundusstack/secrets@0.8.7

## 0.5.7

### Patch Changes

- a2320e8: Module-level values follow 07 Code style § 7.12: arrays and objects of literals are `as const`, sets of names are `as const` arrays, and objects created once and shared (the platform's JSON:API client, the key material of key rings and TLS identities, the address lists of OAuth checks, the MSW worker of stories) come from memoized `use<Name>` functions. `module-sdk` reads `CI` in a `config/` function. The public API is unchanged.
- Updated dependencies [a2320e8]
- Updated dependencies [f2f7f17]
  - @fundusstack/approvals@0.4.7
  - @fundusstack/secrets@0.8.6
  - @fundusstack/core@0.9.1

## 0.5.6

### Patch Changes

- 00998ae: The source files lie in the folders of 07 Code style § 7.2 (`constants/`, `interfaces/`, `repositories/`, `services/`). The public API is unchanged.

## 0.5.5

### Patch Changes

- Updated dependencies [ee3ace6]
  - @fundusstack/core@0.9.0
  - @fundusstack/approvals@0.4.5
  - @fundusstack/secrets@0.8.4

## 0.5.4

### Patch Changes

- 4b1a73e: The error code registry answers three codes with the status the MCP gateway documents for them, the only API that
  returns them: `reidentification_not_approved` with `409` (was `403`), `secret_provider_missing` with `422` (was
  `500`) and `oauth_url_forbidden` with `502` (was `400`). A gateway error that keeps its status no longer needs a
  status of its own besides its code.
- Updated dependencies [4b1a73e]
  - @fundusstack/core@0.8.0
  - @fundusstack/secrets@0.8.3
  - @fundusstack/approvals@0.4.4

## 0.5.3

### Patch Changes

- Updated dependencies [0021684]
  - @fundusstack/core@0.7.0
  - @fundusstack/secrets@0.8.2
  - @fundusstack/approvals@0.4.3

## 0.5.2

### Patch Changes

- Updated dependencies [70a6a04]
  - @fundusstack/core@0.6.0
  - @fundusstack/approvals@0.4.2
  - @fundusstack/secrets@0.8.1

## 0.5.1

### Patch Changes

- Updated dependencies [5173baa]
  - @fundusstack/secrets@0.8.0

## 0.5.0

### Minor Changes

- 83b4814: Breaking: `createPseudonymizer`, `createSqlPseudonymKeys`, `createSqlErasureJournal`, `pseudonymMigrationSql`,
  `pseudonymTenantKeyMigrationSql`, `erasureJournalMigrationSql` and `pseudonymousActor` return an `IResult`, and every
  method of `Pseudonymizer`, `PseudonymKeys` (except `versionsOf`) and `ErasureJournal` returns a `Promise` of one
  instead of rejecting with a `FundusError`. An own `PseudonymKeys` or `ErasureJournal`, and the `lookupOf` given to
  `ErasureJournal.contains`, must return results too. A failed result, not a thrown error, now means: roll the tenant
  transaction back.

### Patch Changes

- Updated dependencies [5a19113]
  - @fundusstack/secrets@0.7.0

## 0.4.3

### Patch Changes

- Updated dependencies [a59678d]
  - @fundusstack/secrets@0.6.0

## 0.4.2

### Patch Changes

- Updated dependencies [cb1fdad]
  - @fundusstack/core@0.5.0
  - @fundusstack/secrets@0.5.2
  - @fundusstack/approvals@0.4.1

## 0.4.1

### Patch Changes

- 06dcac1: Use the results that `@fundusstack/authz` and `@fundusstack/approvals` now return; the behaviour is unchanged.
- Updated dependencies [9566a7d]
- Updated dependencies [f970adb]
  - @fundusstack/approvals@0.4.0
  - @fundusstack/core@0.4.0
  - @fundusstack/secrets@0.5.1

## 0.4.0

### Minor Changes

- 1da0d04: **Breaking:** the tenant keys are generated by the package and stored envelope encrypted with the data key of the
  tenant, so no configuration lists a tenant or its keys.

  - `createSecretPseudonymKeys` and `SecretPseudonymKeysInput` are removed. Use `createSqlPseudonymKeys({ tables,
    dataKeys })` with the `DataKeys` of `@fundusstack/secrets`, and add the table of `pseudonymTenantKeyMigrationSql` in
    a migration of the product database.
  - `PseudonymKeys` changed: every method runs in the tenant transaction (`sql`); `keyOf` returns `undefined` for a
    version that is not stored; `createKey`, `versionsOf` and `destroy` are new.
  - `purgeTenant` destroys the tenant keys itself and returns nothing; `TenantPurge` is removed. Call
    `finishTenantPurge` once the purge committed.
  - `startKeyRotation` generates the new key; nothing has to be stored before.
  - `forget` journals the subject under every stored key version, and `ErasureJournalLookupInput.lookupOf` may return
    `undefined`.
  - Existing keys move with `importKey`; see "Moving existing keys" in the README. A tenant with mappings and no stored
    key fails with `pseudonym_key_missing`.

## 0.3.0

### Minor Changes

- bef1074: **Breaking:** the packages move from `@funduslabs` on GitHub Packages to
  `@fundusstack` on npm (`https://registry.npmjs.org/`). The code is the same;
  only the scope and the registry change. Releases of the old names stop, and
  the old names are deprecated.

  Migrate a consumer once:

  1. Replace the scope in every `package.json`, import, filter and script, for
     example with
     `git grep -lz '@funduslabs' | xargs -0 perl -pi -e 's/\@funduslabs\b/\@fundusstack/g'`.
  2. Point the scope at npm instead of GitHub Packages. The packages are
     restricted, so reading them needs a token of the npm organisation
     `fundusstack`. In `.npmrc`:

     ```ini
     @fundusstack:registry=https://registry.npmjs.org/
     //registry.npmjs.org/:_authToken=${NODE_AUTH_TOKEN}
     ```

     In CI, set `NODE_AUTH_TOKEN` to a read-only npm token for `@fundusstack`
     (`actions/setup-node` with `registry-url: https://registry.npmjs.org`).
     Locally, run `npm login` as a member of the organisation.

  3. Run `pnpm install` to rewrite the lockfile.

### Patch Changes

- 1dcf6ff: Every export declares its type, so the package compiles with
  `isolatedDeclarations`. The types of the exports do not change.
- 6ce5bba: The tests moved from `src/` to `test/` and import the package only by its name. The published code is
  unchanged.
- Updated dependencies [a3ce32a]
- Updated dependencies [1dcf6ff]
- Updated dependencies [f1aff68]
- Updated dependencies [e1d70d0]
- Updated dependencies [bef1074]
- Updated dependencies [1ae137e]
- Updated dependencies [9d3fa1e]
- Updated dependencies [6138bcb]
- Updated dependencies [94a696b]
  - @fundusstack/core@0.3.0
  - @fundusstack/secrets@0.5.0
  - @fundusstack/approvals@0.3.0

## 0.2.0

### Minor Changes

- edb8908: Events take the plain webhook envelope: `id`, `type`, `tenantId`, `occurredAt`, `actor`, `data` and an
  optional `audience`.

  Breaking:

  - `FundusEvent`, `createEvent`, `source` and `Actor.displayName`/`pseudonymous` are gone; use
    `EventEnvelope`. An actor has `type` (`user`, `service_account`, `operator`, `system`), `id` (not for
    `system`) and `act`; a pseudonym is recognised by its `psn_` id.
  - Every event type is `<slug>.<resource>.<event>`: the platform's start with `platform.`
    (`platform.user.deleted`), and `POST /events` accepts only types that start with the sending product's slug.
    Webhook subscribers in `fundus.config.yaml` need the new names; stored tenant subscriptions are migrated.
  - `POST /events` refuses any other member of the actor. `platform.tenant.created` has no `slug` in `data`,
    `platform.tenant.owner_access_reset` no `reason`.
  - `defineOutbox` takes no `source`; `createPseudonymizer` takes `slug` instead of `eventPrefix` and `source`,
    and emits `<slug>.pseudonym.reidentified`.

### Patch Changes

- c6b048d: **Breaking:** every resource id is a UUIDv7 instead of a prefixed id such as
  `usr_…` (§ 8.7 (1)). Products and permissions keep their declared names.

  - `core`: `createUuidV7()` and `isUuid()` replace `createId()` and `idPrefix()`.
  - `service-platform`: ids are `format: uuid`, the columns are `uuid`. The ids
    of an existing installation are not converted: the migration fails on a
    database that holds them, so create the database anew.
  - `service-platform`: `platform.token.revoked` names the `principalType` of an
    API or personal access token.
  - `events-server`: `outboxTableSql` creates `tenant_id` and `id` as `uuid`, and
    the dispatcher expects these types. Change the columns of an existing outbox
    table, and write its tenant policy as
    `tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid`.
  - `platform-sdk`: resource ids and tenant ids have to be UUIDs.

- Updated dependencies [1681358]
- Updated dependencies [a94faa9]
- Updated dependencies [edb8908]
- Updated dependencies [9624b2d]
- Updated dependencies [c6b048d]
  - @funduslabs/core@0.2.0
  - @funduslabs/approvals@0.2.0
  - @funduslabs/secrets@0.4.0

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
