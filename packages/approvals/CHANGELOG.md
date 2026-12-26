# @fundusstack/approvals

## 0.84.0

### Minor Changes

- Everything in the repository now has one version: every package, image and chart.

## 0.6.10

### Patch Changes

- Updated dependencies [54b0eff]
  - @fundusstack/core@0.21.0

## 0.6.9

### Patch Changes

- Updated dependencies [d94c2ce]
  - @fundusstack/core@0.20.0

## 0.6.8

### Patch Changes

- Updated dependencies [0c47665]
- Updated dependencies [ea9efee]
  - @fundusstack/core@0.19.0

## 0.6.7

### Patch Changes

- Updated dependencies [100783f]
  - @fundusstack/core@0.18.0

## 0.6.6

### Patch Changes

- Updated dependencies [6fe8b99]
  - @fundusstack/core@0.17.0

## 0.6.5

### Patch Changes

- Updated dependencies [c1f727c]
  - @fundusstack/core@0.16.0

## 0.6.4

### Patch Changes

- Updated dependencies [3793c26]
  - @fundusstack/core@0.15.0

## 0.6.3

### Patch Changes

- Updated dependencies [f7db930]
  - @fundusstack/core@0.14.0

## 0.6.2

### Patch Changes

- Updated dependencies [a728840]
  - @fundusstack/core@0.13.0

## 0.6.1

### Patch Changes

- Updated dependencies [9e3c5cb]
  - @fundusstack/core@0.12.0

## 0.6.0

### Minor Changes

- 04700ed: An approval request can have the system as requester: `requester` of `IApprovalRequest` and
  `ICreateApprovalRequestArgs` is now an `IActor` instead of an `IIdentifiedActor`, so a product can pass
  `{ type: "system" }` for a request it raises itself. Any principal of the tenant may decide such a request, also
  under `four_eyes`, and no decision counts as `isByRequester`.

  Breaking for code that reads the requester: `request.requester.id` is now `string | undefined`. Handle the
  `system` requester, which has no id, before using the id.

## 0.5.3

### Patch Changes

- Updated dependencies [1d11e96]
  - @fundusstack/core@0.11.0

## 0.5.2

### Patch Changes

- 149fd9d: Document every parameter and return value of the exported functions and every property of the interfaces in
  JSDoc, and drop citations of old decisions from the comments. No change to the code.
- Updated dependencies [149fd9d]
  - @fundusstack/core@0.10.4

## 0.5.1

### Patch Changes

- ca469da: `createApprovalRequest` and `recordDecision` check their input in functions of their own, and `snapshotActor` is typed with overloads instead of a type assertion (07 Code style § 7.7 (5), § 7.9). Behaviour does not change.

## 0.5.0

### Minor Changes

- 88b6131: Breaking for `@fundusstack/approvals`: names and types follow 07 Code style § 7.6 and § 7.7. Every exported interface and type is named `I<Name>` (`IApprovalRequest`, `IApprovalPolicy`, …), the arguments of each function are `I<Function>Args` (`ICreateApprovalRequestArgs`, …), the arguments shared by `approveApprovalRequest` and `rejectApprovalRequest` are `IApprovalRequestDecision`, and `ApprovalDecision.byRequester` is `isByRequester`. `pseudonymization` follows the renames.

## 0.4.8

### Patch Changes

- af86488: Use the renamed types of `@fundusstack/core` (`IEventEnvelope`, `IActor`, `ILogger` and the others of 07 Code style § 7.6). No change in behaviour.
- Updated dependencies [af86488]
  - @fundusstack/core@0.10.0

## 0.4.7

### Patch Changes

- a2320e8: Module-level values follow 07 Code style § 7.12: arrays and objects of literals are `as const`, sets of names are `as const` arrays, and objects created once and shared (the platform's JSON:API client, the key material of key rings and TLS identities, the address lists of OAuth checks, the MSW worker of stories) come from memoized `use<Name>` functions. `module-sdk` reads `CI` in a `config/` function. The public API is unchanged.
- Updated dependencies [f2f7f17]
  - @fundusstack/core@0.9.1

## 0.4.6

### Patch Changes

- 53e202e: The source files lie in the folders of 07 Code style § 7.2 (`errors/`, `services/`). The public API is unchanged.

## 0.4.5

### Patch Changes

- Updated dependencies [ee3ace6]
  - @fundusstack/core@0.9.0

## 0.4.4

### Patch Changes

- Updated dependencies [4b1a73e]
  - @fundusstack/core@0.8.0

## 0.4.3

### Patch Changes

- Updated dependencies [0021684]
  - @fundusstack/core@0.7.0

## 0.4.2

### Patch Changes

- Updated dependencies [70a6a04]
  - @fundusstack/core@0.6.0

## 0.4.1

### Patch Changes

- Updated dependencies [cb1fdad]
  - @fundusstack/core@0.5.0

## 0.4.0

### Minor Changes

- 9566a7d: Breaking: `approvalStatusAt(request, now?)` returns an `IResult<ApprovalStatus, ApprovalFailure>` instead of throwing a
  `RangeError`; an invalid `now` fails with `invalid_request`, like the other functions of the package.

### Patch Changes

- Updated dependencies [f970adb]
  - @fundusstack/core@0.4.0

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

- 9d3fa1e: The tests moved from `src/` to `test/` and import the package only by its name. The published code is
  unchanged.
- Updated dependencies [a3ce32a]
- Updated dependencies [1dcf6ff]
- Updated dependencies [f1aff68]
- Updated dependencies [e1d70d0]
- Updated dependencies [bef1074]
- Updated dependencies [1ae137e]
  - @fundusstack/core@0.3.0

## 0.2.0

### Minor Changes

- 1681358: Breaking: `Result`, `Ok` and `Err` are replaced by `IResult<TValue, TError>`, and
  the flag `ok` of a result is now `isOk`. The error codes of `FundusError` are
  those of the new registry `ERROR_CODES`; another code no longer compiles.

  `core` also exports the error value `IError`, `isErrorCode` and `memoize`.
  `FundusError` is deprecated.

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

### Patch Changes

- Updated dependencies [1681358]
- Updated dependencies [edb8908]
- Updated dependencies [c6b048d]
  - @funduslabs/core@0.2.0

## 0.1.0

### Minor Changes

- 0d96f5e: Add `@funduslabs/approvals`: approval requests with configurable four-eyes decisions (`createApprovalRequest`, `approveApprovalRequest`, `rejectApprovalRequest`, `withdrawApprovalRequest`, `expireApprovalRequest`, `approvalStatusAt`). Policies set the number of required approvals, whether the requester may decide, and when a decision needs a reason; functions return a `Result` with typed failures and the change the product emits as a `FundusEvent`.

### Patch Changes

- Updated dependencies [e1678dc]
- Updated dependencies [d9f1fe2]
- Updated dependencies [4b209a6]
  - @funduslabs/core@0.1.0
