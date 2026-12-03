# @funduslabs/platform-sdk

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
