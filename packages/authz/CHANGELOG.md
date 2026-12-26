# @fundusstack/authz

## 0.84.0

### Minor Changes

- Everything in the repository now has one version: every package, image and chart.

## 0.15.2

### Patch Changes

- Updated dependencies [54b0eff]
  - @fundusstack/core@0.21.0

## 0.15.1

### Patch Changes

- Updated dependencies [d94c2ce]
  - @fundusstack/core@0.20.0

## 0.15.0

### Minor Changes

- 598c2bb: The base schema knows the service that manages demos: the relation `demo_manager` and the permission `manage_demos` of
  `installation`, and the relation `filler` with the permission `fill` of `tenant`.
- 5a0ff92: Every call to SpiceDB has a time limit: 5 seconds, and 30 seconds for `writeSchema` and `deleteRelationships`. A SpiceDB that takes the connection and hangs fails the call instead of holding up the caller for good.

### Patch Changes

- Updated dependencies [0c47665]
- Updated dependencies [ea9efee]
  - @fundusstack/core@0.19.0

## 0.14.1

### Patch Changes

- Updated dependencies [100783f]
  - @fundusstack/core@0.18.0

## 0.14.0

### Minor Changes

- b5cbaca: `ISpiceDbError` has a `code` when SpiceDB says why it refused a call, e.g. `ERROR_REASON_SCHEMA_TYPE_ERROR delete_relation role#notes_use`. It holds no ids, so it may be logged, and `describeError` includes it.

## 0.13.1

### Patch Changes

- Updated dependencies [6fe8b99]
  - @fundusstack/core@0.17.0

## 0.13.0

### Minor Changes

- 41099c9: The base schema of `composeSchema` has the definition `secrets/binding`, whose `consumer`, the service account of a service of the tenant, may `resolve` a secret.

### Patch Changes

- Updated dependencies [c1f727c]
  - @fundusstack/core@0.16.0

## 0.12.0

### Minor Changes

- 7ab27da: The base schema of `composeSchema` has the definitions of the platform's secret store, `secrets/folder` and `secrets/secret`, with `view`, `reveal`, `write`, `manage` and `use`, inherited from folder to folder.

  Breaking: the catalogue passed to `composeSchema` must contain `platform.manage_secrets`, and no product may have the namespace `secrets`.

### Patch Changes

- Updated dependencies [3793c26]
  - @fundusstack/core@0.15.0

## 0.11.4

### Patch Changes

- Updated dependencies [f7db930]
  - @fundusstack/core@0.14.0

## 0.11.3

### Patch Changes

- Updated dependencies [a728840]
  - @fundusstack/core@0.13.0

## 0.11.2

### Patch Changes

- Updated dependencies [9e3c5cb]
  - @fundusstack/core@0.12.0

## 0.11.1

### Patch Changes

- Updated dependencies [1d11e96]
  - @fundusstack/core@0.11.0

## 0.11.0

### Minor Changes

- 5e89208: `lookupResources` takes an optional `limit` and returns at most that many ids. SpiceDB takes at most 1000 per request (`optionalLimit`), so a larger limit is read in several requests along SpiceDB's cursor. Asking for one more than needed tells whether more follow.

## 0.10.2

### Patch Changes

- 149fd9d: Document every parameter and return value of the exported functions and every property of the interfaces in
  JSDoc, and drop citations of old decisions from the comments. No change to the code.
- Updated dependencies [149fd9d]
  - @fundusstack/core@0.10.4

## 0.10.1

### Patch Changes

- 2826d4d: `composeSchema`, `readRelationships` and `schemaFragmentProblemOf` are split into smaller functions, and `parseSpiceDbJson` has no type assertion (07 Code style § 7.7 (5), § 7.9). The composed schema and the behaviour do not change.

## 0.10.0

### Minor Changes

- 85decc5: Breaking for `@fundusstack/authz`: names and types follow 07 Code style § 7.6 and § 7.7. Every exported interface and type is named `I<Name>` (`IRelationship`, `IConsistency`, `ISpiceDbContext`, …); the arguments of a function are `I<Function>Args` (`CheckPermissionInput` → `ICheckPermissionArgs`, `LookupResourcesInput` → `ILookupResourcesArgs`, `SchemaInput` → `IComposeSchemaArgs`, …); the shared arguments of writing and deleting are `IRelationshipWrite` and `IRelationshipDeletion`. `StoredRelationship` is gone: use `IRelationship`. `CheckPermissionResult.allowed` is `isAllowed`. The platform and `testing` follow the renames.

## 0.9.3

### Patch Changes

- Updated dependencies [af86488]
  - @fundusstack/core@0.10.0

## 0.9.2

### Patch Changes

- a2320e8: Module-level values follow 07 Code style § 7.12: arrays and objects of literals are `as const`, sets of names are `as const` arrays, and objects created once and shared (the platform's JSON:API client, the key material of key rings and TLS identities, the address lists of OAuth checks, the MSW worker of stories) come from memoized `use<Name>` functions. `module-sdk` reads `CI` in a `config/` function. The public API is unchanged.
- Updated dependencies [f2f7f17]
  - @fundusstack/core@0.9.1

## 0.9.1

### Patch Changes

- 31442a8: The source files lie in the folders of 07 Code style § 7.2 (`constants/`, `repositories/`, `services/`). The public API is unchanged.

## 0.9.0

### Minor Changes

- ee3ace6: `SchemaPermission` takes `isPeopleOnly`. For such a permission of a product, `composeSchema` writes `tenant#assigned_<permission>: user` and `role#<permission>: user:*`, and the tenant's permission also needs `enabled_<namespace>->person`; `product` has the relation `person: user:*`, which the platform writes with `principal` (FUN-272).

### Patch Changes

- Updated dependencies [ee3ace6]
  - @fundusstack/core@0.9.0

## 0.8.0

### Minor Changes

- c489658: The base schema of `composeSchema` has `customer_resource` for the resources of customer services: the object `<tenant>/<slug>/<kind>/<id>` has `owner`, `editor`, `viewer` and a `parent`, and `manage`, `edit` and `view` follow the parent. The account a customer service is registered with (`tenant#event_publisher`) also holds `platform_write_relationships`, `platform_read_relationships` and `platform_check_access`.

## 0.7.0

### Minor Changes

- e8f2978: The permissions a customer service declares in its manifest (`x-invoices.approve`) are data, not schema: the base schema of `composeSchema` has the definition `customer_permission`, whose object `<tenant>/<slug>/<name>` is held by the tenant's owners, by whoever was given it directly (`assignee`) and by the assignees of the roles that contain it (`role`). Registering a customer service never writes the SpiceDB schema.

  `service-platform` keeps the last valid manifest of each customer service (column `manifest`, migration 0036; fetching it follows with FUN-145). Its permissions appear in the permission catalogue of its own organization only, and roles, assignments (also to teams with or without subteams), the "no escalation" check and the evaluations of the authorisation API handle them like every other permission. Deleting a customer service removes its permissions from the organization's roles and assignments and deletes their relationships. Asking about a `customer_permission` object directly is `400`.

  `readRelationships` and `deleteRelationships` of `@fundusstack/authz` take `resourceIdPrefix`, the resources whose id starts with it.

## 0.6.2

### Patch Changes

- Updated dependencies [4b1a73e]
  - @fundusstack/core@0.8.0

## 0.6.1

### Patch Changes

- Updated dependencies [0021684]
  - @fundusstack/core@0.7.0

## 0.6.0

### Minor Changes

- b3c8393: The base schema starts with `use expiration` and holds the `delegation` of policy § 9.7 (2) (`FUN-218`): a user's
  `delegator`, the service account of a service as `delegate` (`with expiration`), the service accounts it may call as
  `receiver`, and its `tenant`. `act` holds for the delegate until the delegation expires and while it is a member of the
  tenant, `delegator_active` while the user is a member, `reach` for each receiver. A `Relationship` may carry
  `expiresAt` (RFC 3339), which `writeRelationships` sends as SpiceDB's `optionalExpiresAt`; `StoredRelationship` is now
  the same type.

## 0.5.1

### Patch Changes

- Updated dependencies [70a6a04]
  - @fundusstack/core@0.6.0

## 0.5.0

### Minor Changes

- 15ca47c: **Breaking:** the authorisation API and `POST /events` decide by the permissions of the caller in SpiceDB, not by the
  kind of its credential.

  - `POST /authz/relationship-updates`, `DELETE /authz/relationships` and `POST /events` are only for services, with the
    service's own JWT (`client_credentials`). A person's JWT gets `403` `permission_missing`, whether a service forwards
    or exchanges it, so a product that writes relationships or delivers events with the JWT of a request must use its own.
  - `GET /authz/relationships` needs `platform.view_access` or the service's own JWT.
  - `POST /authz/evaluations` and `GET /authz/resources` answer about the caller only: a `subject` in a check or
    `filter[subject]` is `400`. Ask about a subject, also about yourself by name, with `POST /authz/subject-evaluations`
    or `GET /authz/subject-resources`. They need `platform.view_access` or a service that the tenant has enabled, so a
    disabled product can no longer ask.
  - `POST /events` refuses a caller that may not deliver events with the code `permission_missing` instead of
    `forbidden`.
  - The platform stores the permissions of services as relationships: `tenant#service@service_account:<slug>` for every
    installed product in every tenant, also in existing ones at its next start, and
    `product_namespace:<namespace>#writer@service_account:<slug>`, the namespace a service writes.
  - `@fundusstack/platform-sdk`: `authz.check`, `checkMany` and `listResources` call the new operations when a subject
    is given.
  - `@fundusstack/authz`: the base schema of `composeSchema` has `tenant#service`, the definition `product_namespace` and
    the permissions of services, and refers to `platform.view_access`, which the catalogue must contain.
  - `@fundusstack/testing`: the fake platform behaves the same way.

  `fundus-mcp-gateway`, which consumes this API as a released package, must follow these changes when it updates.

### Patch Changes

- d4d03ec: **Breaking:** `POST /api/platform/v1/events` takes the events of service accounts, customer services included, and no
  longer lets the sender choose the event's id.

  - The request has no `id`; one is refused (`400`). The platform assigns a UUIDv7 and answers with it.
  - `Idempotency-Key` is required (1 to 255 characters), unique per tenant and producing service. The same content
    again is `200`, other content `409`.
  - The caller needs `platform.publish_events`, which the platform gives the service account of every configured service
    and the one a customer service names. Every other principal is `403 permission_missing`.
  - A customer service publishes only types that start with its own slug (`x-…`). No product slug may start with `x-`.
  - Customer services have an optional `serviceAccount` relationship, the account that delivers their events, and their
    events reach webhook subscriptions.

  `platform-sdk`: `events.publish(event, { idempotencyKey? })` sends the key (default: `event.id`) instead of the id and
  returns `{ status, id }` with the id the platform assigned. `CustomerService` has `serviceAccountId`, and the create
  and update inputs take it.

  `events-server`: `platformEventTarget` sends the outbox message id as `Idempotency-Key`.

  `testing`: the fake platform behaves like the platform, and `ReceivedPlatformEvent` has `idempotencyKey`.

  Services that consume `platform-sdk` or `events-server` as released packages (`fundus-mcp-gateway`) have to upgrade
  with the platform: earlier versions send an `id` and no `Idempotency-Key`, which this platform refuses (`400`).

- Updated dependencies [cb1fdad]
  - @fundusstack/core@0.5.0

## 0.4.0

### Minor Changes

- 06dcac1: Breaking: every function that calls SpiceDB (`checkPermission`, `checkBulkPermissions`, `lookupResources`,
  `lookupSubjects`, `readRelationships`, `writeRelationships`, `deleteRelationships`, `readSchema`, `writeSchema`)
  returns a `Promise` of an `IResult` instead of rejecting. Its error is a `SpiceDbError`, which is now a plain value
  (`spiceDbStatus`, `detail`, `cause`) instead of an `Error`: `spiceDbStatus` is SpiceDB's HTTP status, or `undefined`
  when SpiceDB could not be reached or its answer could not be read. `isSpiceDbInvalidArgument` takes such a value.

### Patch Changes

- Updated dependencies [f970adb]
  - @fundusstack/core@0.4.0

## 0.3.0

### Minor Changes

- 8d201c2: Check the permission `operator` in SpiceDB and erase the credentials of removed operators.

  - `@fundusstack/authz`: `composeSchema` adds the definitions `operator` and `installation`. An `operator` is a `member` of the one object `installation:installation`, which gives it the permission `operator`.
  - The nine operations with `x-fundus-permission: operator` (`/tenants`, `/tenants/{id}`, the products of a tenant, `resend-owner-invitation`, `reset-owner-access`) now check that permission for the operator of the session and answer `403` (`permission_missing`) without it. Their documentation lists `403`; the check no longer depends on the kind of credential.
  - At every start the platform brings SpiceDB in line with `platform.operators`, under an advisory lock so replicas that start together do it one after the other: it writes the relationship of every configured address that is new and deletes the others, through the outbox of the operator partition. `/health/ready` means that it is applied. The id of an operator is derived from its address, so SpiceDB holds no address.
  - An address that was removed from `platform.operators` loses its sessions (`platform.session.revoked` with the reason `operator_removed`), its authenticator apps and its recovery codes at the next start. When the address is added again, the operator enrols a new app.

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

- 1ae137e: **Breaking:** service accounts sign in with OAuth client credentials, and personal access tokens (`fpat_`) and API
  tokens (`fsat_`) are gone.

  - A service account is an OAuth client: its `client_id` is its ID. It authenticates at `POST /auth/oauth/token` with a
    client secret (`client_secret_basic`) or a signed assertion (`private_key_jwt`) and gets an opaque access token
    (`fcat_…`) without a refresh token, bound to the platform or to one enabled product (`audience`). Secrets and tokens
    are stored only as hashes.
  - New operations `GET`/`POST /organization/service-accounts/{id}/credentials` and
    `DELETE …/credentials/{credentialId}` (`service-account-credentials`; `platform.manage_service_accounts`) create,
    list and revoke client secrets and public keys, at most 2 open at a time (`409` `credential_limit_reached`, which
    `core` adds). A secret is returned once in `meta.secret`. Events: `platform.service_account_credential.created` and
    `.revoked`.
  - Suspending or deleting a service account, or suspending its tenant, revokes its credentials and tokens for good;
    a suspended, expired or deleted account and a revoked credential are refused in the next request. An account that
    expires has no event: its credentials are refused while it is expired, and work again if its expiry date is moved.
  - Removed: `GET`/`POST …/users/{id}/tokens`, `GET`/`POST …/service-accounts/{id}/tokens` and their `DELETE`
    operations, the table `identity_token` (migration `0023_service_account_credentials`), the permission
    `platform.create_personal_access_token` (also removed from `authz` and from the fake platform of `testing`), the
    settings `tokens.maxLifetime` and `durations.tokenActivity`, and the events `platform.token.created`.
    `platform.token.revoked` stays for OAuth tokens of users.
  - The security scheme `bearerToken` now means the access token of a service account.
  - `platform-sdk`: `serviceAccounts.tokens` and `useServiceAccountTokens` are replaced by `serviceAccounts.credentials`
    and `useServiceAccountCredentials`. `app-platform` shows client secrets instead of API tokens and no longer lists
    personal access tokens of a user.

### Patch Changes

- 1dcf6ff: Every export declares its type, so the package compiles with
  `isolatedDeclarations`. The types of the exports do not change.
- 907cf12: The tests moved from `src/` to `test/` and import the package only by its name. The published code is
  unchanged.
- 228a1db: The tests mock the network with MSW. The published code is unchanged.

## 0.2.1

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

## 0.2.0

### Minor Changes

- 17850f6: Permission ids are `<slug>.<name>` (`mcp-gateway.use`, before `mcp_gateway.use`), and the `namespace` of a permission is the slug. SpiceDB names are unchanged (`mcp_gateway_use`); `@funduslabs/authz` translates with `spiceDbPermissionNameOf`, and stored roles and assignments are migrated. Evaluations accept ids besides SpiceDB names. New platform permissions, held by owners only until assigned: `platform.manage_modules`, `platform.develop_modules` and `platform.manage_services`.
- 87950ac: Products are enabled per tenant instead of licensed. A product is either enabled for a tenant or not, without plans, trials, limits or end dates; a product that is not enabled answers `404` (exactly like one that does not exist) and none of its permissions is granted, also to the owner and to other services.

  - `service-platform`: the table `registry_enabled_product` replaces `registry_license` (a migration turns every license that gives access into an enabled product and drops the rest). A platform without `platform.operators` enables every installed product for every tenant at each start (`product.enabled`). The endpoints `/organization/licenses` and `/tenants/{id}/licenses`, the license sweeper with its policy and the nine `license.*` events are gone; so are `platform.licensing`, `platform.durations.licenseSweep` and `plans` and `defaultPlan` of a product (a leftover key stops the start). The proxy and the module files answer `404` instead of `403 product_not_licensed`; `409 product_not_licensed` of the permission assignments is `409 product_not_enabled`. `GET /organization/products` returns `enabled` for each product, all products to the owner and the admins and only the usable ones to everybody else, with `filter[enabled]` instead of `filter[licensed]` and no `include`. A product that is not enabled still receives the platform's `user.deleted` (it keeps its data for a while) and no other event. Operators have no endpoint to enable or disable a single product until the operator endpoints are built.
  - `authz`: the SpiceDB relation `licensed_<namespace>` of `tenant` is `enabled_<namespace>`.
  - `platform-sdk`: `licenses`, `License`, `LicenseFilter`, `LicensesResource`, `useLicense` and `useLicenses` are gone, with the license operations of the generated types.
  - `testing`: the fake platform and its steps know a product that is enabled or not instead of a license (`addOrganization(enabled)`, `setProductEnabled`, `isProductEnabled`); its proxy answers `404` for a product that is not enabled.
  - `pseudonymization`: the documentation no longer names the removed license event.
  - `module-platform`: the products page shows each product as enabled or not enabled, read-only.

## 0.1.1

### Patch Changes

- 3538908: The README lists every export of the package, its types included.

## 0.1.0

### Minor Changes

- b170d59: Add `@funduslabs/authz`, the SpiceDB HTTP API client extracted from service-platform: permission checks, lookups, relationship reads, writes and deletes, schema, `isSpiceDbInvalidArgument`.
- 4f336f1: Add `composeSchema`, which composes the platform's SpiceDB base schema with the permission catalogue and the products' fragments, and `schemaFragmentProblemOf`, which checks a product's fragment against ADR G-0011 §7.4.6 (`<namespace>/…` names, `relation tenant: tenant`, every permission ending with `& tenant->member`). Moved from service-platform.

### Patch Changes

- 87908ad: README: products reach the authorisation API through `@funduslabs/platform-sdk`, not through this package.
