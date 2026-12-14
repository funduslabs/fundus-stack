# @funduslabs/platform-sdk

## 0.5.0

### Minor Changes

- f53eebc: **Breaking.** The platform no longer accepts `client_secret` in the request body. The generated types drop
  `client_secret` from the token and revocation requests and add `client_assertion_type` and `client_assertion`.
  Applications register `client_secret_basic` or `private_key_jwt` (with `jwks` or `jwks_uri`) instead of
  `client_secret_post`.
- 17850f6: Permission ids are `<slug>.<name>` (`mcp-gateway.use`, before `mcp_gateway.use`), and the `namespace` of a permission is the slug. SpiceDB names are unchanged (`mcp_gateway_use`); `@funduslabs/authz` translates with `spiceDbPermissionNameOf`, and stored roles and assignments are migrated. Evaluations accept ids besides SpiceDB names. New platform permissions, held by owners only until assigned: `platform.manage_modules`, `platform.develop_modules` and `platform.manage_services`.
- 87950ac: Products are enabled per tenant instead of licensed. A product is either enabled for a tenant or not, without plans, trials, limits or end dates; a product that is not enabled answers `404` (exactly like one that does not exist) and none of its permissions is granted, also to the owner and to other services.

  - `service-platform`: the table `registry_enabled_product` replaces `registry_license` (a migration turns every license that gives access into an enabled product and drops the rest). A platform without `platform.operators` enables every installed product for every tenant at each start (`product.enabled`). The endpoints `/organization/licenses` and `/tenants/{id}/licenses`, the license sweeper with its policy and the nine `license.*` events are gone; so are `platform.licensing`, `platform.durations.licenseSweep` and `plans` and `defaultPlan` of a product (a leftover key stops the start). The proxy and the module files answer `404` instead of `403 product_not_licensed`; `409 product_not_licensed` of the permission assignments is `409 product_not_enabled`. `GET /organization/products` returns `enabled` for each product, all products to the owner and the admins and only the usable ones to everybody else, with `filter[enabled]` instead of `filter[licensed]` and no `include`. A product that is not enabled still receives the platform's `user.deleted` (it keeps its data for a while) and no other event. Operators have no endpoint to enable or disable a single product until the operator endpoints are built.
  - `authz`: the SpiceDB relation `licensed_<namespace>` of `tenant` is `enabled_<namespace>`.
  - `platform-sdk`: `licenses`, `License`, `LicenseFilter`, `LicensesResource`, `useLicense` and `useLicenses` are gone, with the license operations of the generated types.
  - `testing`: the fake platform and its steps know a product that is enabled or not instead of a license (`addOrganization(enabled)`, `setProductEnabled`, `isProductEnabled`); its proxy answers `404` for a product that is not enabled.
  - `pseudonymization`: the documentation no longer names the removed license event.
  - `module-platform`: the products page shows each product as enabled or not enabled, read-only.

- 5128b5d: **Breaking:** every JWT that authenticates a call to a service is now an RFC 9068 access token.

  - The header `typ` is `at+jwt`, the claim `client_id` is required and the claim `principalType` is gone. The verifier of `@funduslabs/server` refuses the old shape, so products upgrade together with the platform.
  - A product credential is valid 60 seconds instead of 300.
  - `PlatformCaller` is `{ sub, tenantId, act?, clientId }`. `principal`, `actingClientId`, `token`, `tokenId` and `issuedAt` are gone; a product that still forwards the JWT reads it from the `Authorization` header.
  - The application of an OAuth access token is `client_id` and no longer `act`.
  - `PlatformIssuers.operatorIssuer` lets a verifier accept the JWT of an operator, which has no `tenantId`.

## 0.4.0

### Minor Changes

- f92a536: The OpenAPI types know the `commands` of a product (`ProductCommand`) that `GET /organization/products` returns.
- ac6d715: New optional `licensing.salesEmail` in `fundus.config.yaml`: where organizations ask for a license. `GET /organization/products` returns it as `meta.salesEmail` when set.

### Patch Changes

- abf8a66: Organizations no longer manage their own licenses: only operators give, change and end them (`/tenants/{id}/licenses`). `POST /organization/licenses` and `PATCH /organization/licenses/{id}` are gone, and so is the permission `platform.manage_licenses`; a migration removes it from every role, and the platform deletes its SpiceDB relationships before it writes the new schema. License events go to the holders of `platform.manage_organization`. The platform SDK's OpenAPI types lose the two operations. In the console, "Products and licenses" is read-only and shown to those who manage the organization: no acquiring, plan changes, cancelling or renewing.
- 29e4a1d: There is no tenancy mode any more: one tenant or many is data. Every tenant stores its full address (`tenancy_tenant.host`, unique, `host` or `host:port`), and the tenant of a request is the one whose address is the `Host` header. The setting `platform.tenancy.mode` and `platform.baseUrl` are gone; `platform.operatorAddress` is the domain of its own where operators sign in and manage tenants, and `404` everywhere while it or `platform.operators` is not set; `platform.baseDomain` only completes the first part an operator enters (`POST /tenants` takes an optional `host`). The issuer of a tenant is `https://<tenant-host>/`. The migration gives existing tenants the placeholder address `<slug>.invalid`; set their real address in the database before they are served again. The server variable `baseHost` of the OpenAPI document is now `operatorHost`. The Helm chart and the Compose setup drop the mode and `baseUrl`: the chart takes `ingress.hosts` and `config.platform.operatorAddress`.

  Breaking in `@funduslabs/server`: `PlatformIssuers` is now `{ issuerOf(tenantId) }` instead of `{ mode, baseUrl }`, `PlatformJwtVerifierInput.platformUrl` is required, and the verifier accepts a token only when its `iss` is the issuer of the tenant that `tenantId` names.

  Known gaps: `@funduslabs/platform-sdk` still sends a tenant's API calls only to an issuer on the host of `platformUrl` or one subdomain below it, so a tenant at an unrelated address needs a follow-up in the SDK. The `iss` of a tenant is built with the scheme the request arrived with, as it was in `multi` mode.

## 0.3.0

### Minor Changes

- c13e459: Manage service accounts: `serviceAccounts.create` (with an optional `idempotencyKey`), `update` and `delete` (with the `ETag` of the account as the caller read it, refused with `412` when it changed since), `serviceAccounts.tokens` (`list`, `page`, `create` with the secret shown once, `revoke`), and the roles and permissions given to an account directly (`roles`, `addRoles`, `removeRoles`, `permissions`, `addPermissions`, `removePermissions`). Read service accounts carry `ownerId`. React hooks `useServiceAccountTokens`, `useServiceAccountRoles` and `useServiceAccountPermissions`.
- 1c1efb5: `webhookSubscriptions` and `webhookDeliveries`: the organisation's webhook subscriptions (list, get with `etag`, create and rotate the secret, shown once, update and delete with `If-Match`) and their delivery log with redelivery; React hooks `useWebhookSubscriptions`, `useWebhookSubscription` and `useWebhookDeliveries`.

### Patch Changes

- c0b0d2d: The types of the platform API document that enrolling an authenticator app again during a sign-in replaces the pending one and emits `mfa_factor.deleted`.
- 97d2a97: Regenerated types: `addTeamMembers` documents `403` `permission_not_held` (no escalation through team membership).

## 0.2.3

### Patch Changes

- 5eac86c: Build on `@funduslabs/api-client` for the JSON:API client core instead of an internal copy. No change in behaviour; `moduleFetch` and the shared types (`FetchFunction`, `ListInput`, `SortedListInput`, `ListOperations`, `PageCursor`, `RequestOptions`, `ModuleFetchTransport`) are re-exported from it, and `PlatformPage` is an alias of its `ResourcePage`.
- Updated dependencies [5eac86c]
  - @funduslabs/api-client@0.1.0

## 0.2.2

### Patch Changes

- 0512a3a: The generated types of `products` include `localizedName`, `module`, `navigation` and `slotFills`.

## 0.2.1

### Patch Changes

- d272382: `moduleFetch(usePlatform().fetch)`: a `FundusError` thrown by the module's `fetch` (an error answer, as `@funduslabs/module-sdk` throws it) keeps its code, status and details instead of becoming `unavailable`, also when it comes from the host's copy of `@funduslabs/core` in a federated remote.
- Updated dependencies [3538908]
  - @funduslabs/core@0.1.1

## 0.2.0

### Minor Changes

- 4613f4f: The `products` resource no longer has `manifestUrl`: product origins and manifest URLs stay with the platform (ADR G-0016 §6.3.5). The documented rule for event types is the product's `eventPrefix`.

## 0.1.0

### Minor Changes

- 2f994d8: Add the organisation resources `users`, `teams` (with members), `serviceAccounts`, `applications`, `licenses`, `permissions` and `roles` (with assignees), read-only, with filters, page iterators, single pages and abort signals; the browser transport `moduleFetch(usePlatform().fetch)`, limited to the page's own origin (`createPlatformClient` now takes a `ClientTransport`); and TanStack Query hooks in `@funduslabs/platform-sdk/react` whose query keys are scoped to the tenant and the principal. List iterators now fail on a malformed next link or a repeated cursor instead of stopping silently.
- 87908ad: Add `@funduslabs/platform-sdk`, the client of the platform API: forwarded JWT and product credential transports (one cached token per tenant, renewed before expiry), `authz` (evaluate, check, listResources, listRelationships, updateRelationships, deleteRelationships with ZedTokens and `Fundus-Consistency`), `events.publish`, JSON:API errors mapped to `FundusError` and page iterators.

### Patch Changes

- 4bb9888: `events.publish` keeps the `pseudonymous` marker of an actor (ADR 0015); the generated OpenAPI types follow the platform's actor schema.
- 6d681de: Regenerated `openapi/v1.ts`: the description of `getProtectedResourceMetadata` covers templated OAuth resources such as `/mcp/{virtualServer}`.
- Updated dependencies [e1678dc]
- Updated dependencies [d9f1fe2]
- Updated dependencies [4b209a6]
  - @funduslabs/core@0.1.0
