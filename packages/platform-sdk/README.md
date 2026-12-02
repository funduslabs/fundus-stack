# @funduslabs/platform-sdk

The client of the Fundus platform API for products ([ADR G-0012](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0012-platform-api-and-access-model.md) §5, §6, §11):
hand-written and domain-shaped, on types generated with `openapi-typescript`
from the platform's OpenAPI snapshot (`apps/service-platform/openapi/v1.json`),
requests made with `openapi-fetch`. Errors are `FundusError`s. The
JSON:API client core (error mapping, resources, pages, filters, `moduleFetch`)
is [`@funduslabs/api-client`](../api-client/README.md); the types and
`moduleFetch` it shares are re-exported here.

| Export                                | Purpose                                                                                    |
| ------------------------------------- | ------------------------------------------------------------------------------------------ |
| `createPlatformClient`                | `createPlatformClient({ platformUrl, transport, fetch? })` → `{ authz, events, users, … }` |
| `forwardedJwt`                        | Transport on behalf of the caller: the verified JWT of the current request                 |
| `createProductCredentials`            | Product credentials for background work; `.forTenant(tenantId)` is the transport           |
| `moduleFetch`                         | Transport of a product module in the browser: `moduleFetch(usePlatform().fetch)`           |
| `ClientTransport`                     | What `transport` takes: a `PlatformTransport` (server) or a `ModuleFetchTransport`         |
| `paths`, `components`, `operations`   | The generated OpenAPI types                                                                |
| `User`, `Team`, `License`, ...        | Domain types of the resources: the `id` and the attributes, flat                           |
| `Consistency`, `PermissionCheck`, ... | Input and result types of the resources                                                    |

The sub-path `@funduslabs/platform-sdk/react` holds the TanStack Query hooks
(see [React hooks](#react-hooks)).

## Transports

The transport is chosen when the client is created (G-0012 §11.3).

```ts
import { createPlatformClient, createProductCredentials, forwardedJwt } from "@funduslabs/platform-sdk";

// On behalf of the caller: the JWT the product received and verified.
const platform = createPlatformClient({ platformUrl, transport: forwardedJwt(requestJwt) });

// Background work: once per process, the secret referenced in fundus.config.yaml
// (clientSecret: "${env:MCP_GATEWAY_PLATFORM_SECRET}").
const credentials = createProductCredentials({ platformUrl, productSlug: "mcp-gateway", clientSecret });
const tenantPlatform = createPlatformClient({ platformUrl, transport: credentials.forTenant(tenantId) });
```

- **Forwarded JWT:** sent as it is; it lives 60 seconds, so such a client
  belongs to one request.
- **Product credential:** client credentials grant at
  `/api/platform/v1/auth/oauth/token` with `client_secret_basic`
  (`client_id` = product slug) and `resource=urn:fundus:tenant:<id>`.
  **One cached token per tenant**, shared by concurrent calls, renewed
  `renewBeforeExpiry` (default one minute, at most half the lifetime) before
  it expires. Failed requests are not cached; when the platform answers `401`
  the token is dropped and the request sent once more with a new one (a
  token rejected twice is dropped too). A token issued for another tenant
  than requested is refused.
- **Module in the browser:** `moduleFetch(usePlatform().fetch)` sends the
  requests through the platform's `fetch`, which carries the session; the
  module never sees a token (ADR G-0011). `platformUrl` must be the origin
  the page runs on (`location.origin`); another origin is refused when the
  client is created, and every request goes to that origin, whatever path
  it has. Redirects are refused here too. Event delivery needs a server
  transport, so `events.publish` is refused (`forbidden`).
- **Tenant routing:** requests go to the origin of the token's `iss` (the
  tenant issuer). It must be the host of `platformUrl` or a direct subdomain
  of it with the same scheme, so a token never leaves the platform.
  Redirects are not followed, so a request body never leaves it either.

## Resources

| Call                                     | Operation                                                                                 |
| ---------------------------------------- | ----------------------------------------------------------------------------------------- |
| `authz.evaluate({ checks })`             | `POST /authz/evaluations`, 1 to 500 checks; one `boolean` per check, in order             |
| `authz.check({ resource, permission })`  | One check through the same operation                                                      |
| `authz.listResources({ type, ... })`     | `GET /authz/resources`; an async iterable of ids over every page                          |
| `authz.listRelationships(filter)`        | `GET /authz/relationships`; an async iterable of relationships over every page            |
| `authz.updateRelationships({ updates })` | `PATCH /authz/relationships`, atomic; returns `{ zedToken }` (`Fundus-ZedToken`)          |
| `authz.deleteRelationships(filter)`      | `DELETE /authz/relationships`, `resourceType` required; returns `{ zedToken }`            |
| `events.publish(event)`                  | `POST /events` with an outbox `FundusEvent`; `{ status: "created" \| "alreadyAccepted" }` |

Reads take `consistency`: `{ kind: "full" }` or
`{ kind: "atLeastAsFresh", zedToken }`, sent as `Fundus-Consistency`.
Resources and subjects are written as the API does: `mcp_gateway/server:srv_1`,
`team:tea_1#member`. Relationship writes of a state change belong in the
product's outbox, together with the data change.

### Organisation

Read-only, except service accounts (below); further writes follow when a
product module or the platform's own screens need them.

| Call                                                          | Operation                                                                       |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `users.list(input?)`, `.page(input?)`, `.get(id)`             | `GET /organization/users`, `/users/{id}`                                        |
| `teams.list`, `.page`, `.get`                                 | `GET /organization/teams`, `/teams/{id}`                                        |
| `teams.members(id)`, `.membersPage(id, input?)`               | `GET /organization/teams/{id}/relationships/members`: direct members            |
| `serviceAccounts.list`, `.page`, `.get`                       | `GET /organization/service-accounts`, `/service-accounts/{id}`                  |
| `applications.list`, `.page`, `.get`                          | `GET /organization/applications`, `/applications/{id}` (OAuth clients)          |
| `licenses.list`, `.page`, `.get`                              | `GET /organization/licenses`, `/licenses/{id}` (ADR G-0012 §12.8)               |
| `permissions.list`, `.page`, `.get`                           | `GET /organization/permissions`, `/permissions/{id}`                            |
| `permissions.assignees(id)`, `.assigneesPage(id, input?)`     | `GET /organization/permissions/{id}/relationships/assignees`                    |
| `roles.list`, `.page`, `.get`, `.assignees`, `.assigneesPage` | `GET /organization/roles`, `/roles/{id}`, `/roles/{id}/relationships/assignees` |

Lists take `{ filter, sort?, pageSize? }`: `filter` holds the API's
`filter[…]` parameters by name, list values match any of them
(`status: ["active"]`, `managedBy: [null]` for platform-managed records),
`search` is a string. `list` is an async iterable over every page; `page`
reads one page and returns `{ items, after }`, the `after` to pass for the
next one. Resources come back flat, `{ id, ...attributes }`; members and
assignees as `{ type, id }` (assignees with `includeSubteams` and
`assignedAt`). Ids must be platform ids (`usr_…`, permissions
`<namespace>.<name>`), filter lists non-empty with values that are neither
blank nor hold a comma; anything else is refused (`bad_request`) before
anything is sent. A next link without a cursor, or a cursor the platform
already gave, is a malformed answer (`internal`, `502`). `page` and `get`
take `{ signal }` to abort the request.

```ts
// A product reads its own license (plan, limits, usage) with its credential
// and keeps its cache current from the license.* events (ADR G-0012 §12.8).
for await (const license of platform.licenses.list({ filter: { product: ["mcp-gateway"] } })) {
  console.log(license.status, license.plan, license.usage?.seats);
}
```

**Managing service accounts** (`platform.manage_service_accounts`; roles and
permissions need `platform.manage_access`, ADR G-0012 §3, §8):

| Call                                                                                   | Operation                                                                     |
| -------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `serviceAccounts.create({ name, ownerId, description?, expiresAt?, idempotencyKey? })` | `POST /organization/service-accounts`                                         |
| `serviceAccounts.update({ serviceAccount, changes })`                                  | `PATCH …/{id}` with `If-Match`: rename, `status: "suspended"` or `"active"`   |
| `serviceAccounts.delete(serviceAccount)`                                               | `DELETE …/{id}` with `If-Match`; its tokens are revoked                       |
| `serviceAccounts.tokens.list(id)`, `.page(id, input?)`                                 | `GET …/{id}/tokens`: the tokens not revoked, never their secrets              |
| `serviceAccounts.tokens.create({ serviceAccountId, name, expiresAt? })`                | `POST …/{id}/tokens` → `{ token, secret }`; the secret is shown this once     |
| `serviceAccounts.tokens.revoke({ serviceAccountId, tokenId })`                         | `DELETE …/{id}/tokens/{tokenId}`                                              |
| `serviceAccounts.roles(id)`, `.permissions(id)`                                        | `GET …/{id}/relationships/roles`, `/permissions`: direct assignments `{ id }` |
| `serviceAccounts.addRoles`, `.removeRoles`, `.addPermissions`, `.removePermissions`    | `POST`/`DELETE` of the same linkage, `{ serviceAccountId, ids }`              |

`update` and `delete` take the account as the caller last read it: the
client reads the current `ETag` and refuses with `412` (`precondition_failed`)
when the account it reads differs in any attribute, so a change made in the meantime is never
overwritten. Read service accounts carry `ownerId` from `relationships.owner`.

**Applications need `platform.manage_applications`.** Reading an OAuth
application (`applications.get`), for example to show the MCP client of a
call by name, needs that permission in the caller's session. Whoever views
such a screen must hold it, or the product resolves the names at read time
with the viewer's own session and shows only the id when the platform
answers `404` (it does not reveal that the application exists). Do not copy
application names into product data to work around it.

### Webhooks

The organisation's webhook subscriptions and their delivery log (ADR
G-0011 §8.6, G-0012 §9.4). Every call needs `platform.manage_webhooks`;
without it lists are empty and single resources `not_found`.

| Call                                                     | Operation                                                                              |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `webhookSubscriptions.list`, `.page`                     | `GET /webhook/subscriptions`, oldest first                                             |
| `webhookSubscriptions.get(id)`                           | `GET /webhook/subscriptions/{id}`, with its `etag`                                     |
| `webhookSubscriptions.create(input, { idempotencyKey })` | `POST /webhook/subscriptions`; `{ subscription, secret }`, the secret shown only now   |
| `webhookSubscriptions.update(id, { etag, ...changes })`  | `PATCH /webhook/subscriptions/{id}` with `If-Match`; `status` disables or enables      |
| `webhookSubscriptions.rotateSecret(id)`                  | `POST /webhook/subscriptions/{id}/rotate-secret`; `{ subscription, secret }`           |
| `webhookSubscriptions.delete(id, { etag })`              | `DELETE /webhook/subscriptions/{id}` with `If-Match`, with its delivery log            |
| `webhookDeliveries.list`, `.page`, `.get`                | `GET /webhook/deliveries`, `/deliveries/{id}`, newest first, kept 30 days by default   |
| `webhookDeliveries.redeliver(id, { idempotencyKey })`    | `POST /webhook/deliveries/{id}/redeliver`; `409` `subscription_disabled` when disabled |

Subscriptions read on their own (`get`, `update`, `create`, `rotateSecret`)
carry the `etag` that the next `update` or `delete` needs; a change in
between is `412`. Deliveries carry `subscriptionId` and `redeliveryOf`
(`null` for the first delivery of an event).

The platform keeps the answer of a request with `idempotencyKey` to replay
it, so `create` and `rotateSecret` with a key leave a copy of the secret
there for the replay window. Pass one only where a retry needs it, and
keep the returned secret out of caches (for example TanStack's mutation
cache) once it has been shown.

### Events

`events.publish` takes a `DeliverableEvent`: a `FundusEvent` with object
`data` and an actor type the platform accepts. Every credential used for a
delivery, a retry's included, must belong to the event's tenant, or nothing
is sent; the actor goes without `displayName` (events carry ids, not names).
The platform sets `source` and `tenantId` from the token. Only `201` and
`200` with the event's id count as delivered.

## Errors

A JSON:API error document becomes `FundusError` with the `code` and `detail`
of its first error and the HTTP status; `details.errors` holds every error in
the shape `@funduslabs/server` writes, `details.retryAfter` the seconds of
`Retry-After`. OAuth errors of the token endpoint map `invalid_client` to
`unauthenticated` and `invalid_target` (no license for the tenant) to
`forbidden`, and keep `Retry-After` too. A platform that cannot be reached
or answers with a redirect is `unavailable` (`503`); a success answer that is
not the documented body is `internal` (`502`).

## Types

`src/openapi/v1.ts` is generated, never edited:
`pnpm --filter @funduslabs/platform-sdk openapi:export` regenerates it from
the snapshot, and `pnpm openapi:check` fails when it is out of date.

## React hooks

`@funduslabs/platform-sdk/react` wraps the organisation and webhook resources in
TanStack Query hooks. `react` and `@tanstack/react-query` are optional peer
dependencies, shared singletons of the platform (ADR G-0011).

```tsx
import { createPlatformClient, moduleFetch } from "@funduslabs/platform-sdk";
import { PlatformClientProvider, useUsers } from "@funduslabs/platform-sdk/react";

const client = createPlatformClient({ platformUrl: location.origin, transport: moduleFetch(platform.fetch) });

<PlatformClientProvider client={client} tenantId={platform.tenant.id} principalId={platform.principal.id}>
  <UserPicker />
</PlatformClientProvider>;

function UserPicker() {
  const users = useUsers({ filter: { search: "ad" } });
  const items = users.data?.pages.flatMap((page) => page.items) ?? [];
  // users.hasNextPage, users.fetchNextPage() …
}
```

| Hook                                                              | Reads                                         |
| ----------------------------------------------------------------- | --------------------------------------------- |
| `useUsers`, `useTeams`, `useServiceAccounts`, `useApplications`   | A list as an infinite query, one page a fetch |
| `useLicenses`, `usePermissions`, `useRoles`                       | The same                                      |
| `useServiceAccountTokens`                                         | The tokens of a service account, the same     |
| `useServiceAccountRoles`, `useServiceAccountPermissions`          | The direct assignments of a service account   |
| `useUser`, `useTeam`, `useServiceAccount`, `useApplication`       | One resource by id                            |
| `useLicense`, `usePermission`, `useRole`                          | The same                                      |
| `useTeamMembers`, `usePermissionAssignees`, `useRoleAssignees`    | Members and assignees as infinite queries     |
| `useWebhookSubscriptions`, `useWebhookDeliveries`                 | Webhook subscriptions and deliveries, paged   |
| `useWebhookSubscription`                                          | One subscription with its `etag`              |
| `PlatformClientProvider`, `usePlatformClient`, `platformQueryKey` | Client and tenant for the hooks, query keys   |

Hooks with an id wait while it is `undefined`. Every query key starts with
`["fundus-platform", tenantId, principalId]`: answers depend on the
principal's permissions, so cached answers never cross tenants or
principals. When the session changes, pass the new principal (and remove
the old principal's queries, `queryClient.removeQueries({ queryKey:
platformQueryKey(oldScope) })`); after a change,
`queryClient.invalidateQueries({ queryKey: platformQueryKey(scope, "users") })`
refetches one resource. Queries pass TanStack's `signal`, so a cancelled
query aborts its request. Errors are the `FundusError`s of the client.
