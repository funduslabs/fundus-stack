# @fundusstack/platform-sdk

The client of the Fundus platform API for products:
hand-written and domain-shaped, on types that
`scripts/generateOpenApiTypes.ts` generates from the platform's OpenAPI snapshot (`apps/service-platform/openapi/v1.json`),
requests made with `openapi-fetch`. Every method returns an `IResult` whose
error is an `IApiError` of `@fundusstack/api-client` (re-exported here); `list`
yields one result per item. Nothing throws. The
JSON:API client core (error mapping, resources, pages, filters, `moduleFetch`)
is [`@fundusstack/api-client`](../api-client/README.md); the types and
`moduleFetch` it shares are re-exported here.

| Export                                  | Purpose                                                                                   |
| --------------------------------------- | ----------------------------------------------------------------------------------------- |
| `createPlatformClient`                  | `createPlatformClient({ platformUrl, transport, fetch?, traceparent? })` → `{ authz, … }` |
| `createServiceCredentials`              | The JWTs of a service: `.forTenant` for itself, `.exchange` for its caller, `.forUser`    |
| `moduleFetch`                           | Transport of a product module in the browser: `moduleFetch(usePlatform().fetch)`          |
| `operatorIdOf`                          | `await operatorIdOf(email)`: the id of an operator, its `actor.id` in events              |
| `IClientTransport`                      | What `transport` takes: a `IPlatformTransport` (server) or a `IModuleFetchTransport`      |
| `paths`, `components`, `operations`     | The generated OpenAPI types                                                               |
| `IUser`, `ITeam`, `IRole`, ...          | Domain types of the resources: the `id` and the attributes, flat                          |
| `IConsistency`, `IPermissionCheck`, ... | Input and result types of the resources                                                   |

The sub-path `@fundusstack/platform-sdk/react` holds the TanStack Query hooks
(see [React hooks](#react-hooks)).

## Transports

The transport is chosen when the client is created (G-0012 §11.3). A service
gets every JWT it sends from the token endpoint, as its own service account
(policy § 9.7); it never sends on the JWT it received.

```ts
import { createPlatformClient, createServiceCredentials } from "@fundusstack/platform-sdk";

// Once per process: the secret referenced in fundus.config.yaml
// (secret: "${env:MCP_GATEWAY_PLATFORM_SECRET}"), or a private key for private_key_jwt.
const credentials = createServiceCredentials({
  platformUrl,
  serviceSlug: "mcp-gateway",
  authentication: { clientSecret },
});

// For the caller of the request being handled: the JWT the service received and verified is exchanged.
// `traceparent` sends the request span with every call, so the platform continues the trace (policy § 10.7 (2)).
const platform = createPlatformClient({
  platformUrl,
  transport: credentials.exchange(receivedJwt),
  traceparent: () => formatTraceparent(fields.trace), // of @fundusstack/server
});

// For the service itself, outside a request, in one tenant.
const tenantPlatform = createPlatformClient({ platformUrl, transport: credentials.forTenant(tenantId) });

// A JWT for another service of the installation, sent by the service's own HTTP client.
const { token } = await credentials.exchange(receivedJwt, { audience: "wiki" }).credential();

// For a user outside a request, a scheduled job say: needs private_key_jwt and the user's delegation.
const keyed = createServiceCredentials({
  platformUrl,
  serviceSlug: "mcp-gateway",
  authentication: { privateKey },
});
const userPlatform = createPlatformClient({ platformUrl, transport: keyed.forUser(tenantId, userId) });
```

- **Token exchange** (§ 9.7 (1)): `exchange(receivedJwt, { audience })`
  asks for `grant_type=urn:ietf:params:oauth:grant-type:token-exchange`
  with the received JWT as `subject_token` and the receiver (`platform` by
  default) as `audience`. The receiver sees the caller in `sub`, the service
  in `act` and itself in `aud`. **One cached JWT per received JWT and
  receiver.**
- **Client credentials** (§ 9.7 (3)): `forTenant(tenantId, { audience })`
  asks for `grant_type=client_credentials` with
  `resource=urn:fundus:tenant:<id>` and the receiver as `audience`. The
  receiver sees the service in `sub`, no `act`. **One cached JWT per tenant
  and receiver.**
- **jwt-bearer** (§ 9.7 (2)): `forUser(tenantId, userId, { audience })`
  asks for `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer` with an
  assertion for the user, signed with the key of `private_key_jwt` (`iss` the
  slug, `sub` the user, `tenantId`, `aud` the token endpoint, a new `jti` per
  request, one minute), and the receiver as `audience`. The receiver sees
  the user in `sub`, the service in `act` and itself in `aud`. The platform
  issues it only while the user delegates to the service for that receiver
  (`POST /auth/delegations`), otherwise `invalid_grant`. With a client
  secret, or a tenant or user that is no id, it fails as `bad_request`
  before anything is sent. **One cached JWT per user and receiver.**
- **Authentication** (§ 9.7 (4)): `{ clientSecret }` sends
  `client_secret_basic` (`client_id` = service slug); `{ privateKey, keyId? }`
  signs a `private_key_jwt` assertion (RFC 7523: `iss` and `sub` the slug,
  `aud` the token endpoint, a new `jti`, one minute) with an RSA key
  (`RS256`, `PS256`) or an ECDSA P-256 key (`ES256`) as WebCrypto
  `CryptoKey`, for example
  `crypto.subtle.importKey("jwk", jwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"])`.
- **Caching:** a JWT lives 60 seconds (§ 9.6 (2)). It is shared by concurrent
  calls and renewed `renewBeforeExpiry` (default ten seconds, at most half
  the lifetime) before it expires. Failed requests are not cached; when the
  receiver answers `401` the JWT is dropped and the request sent once more
  with a new one (a JWT rejected twice is dropped too). A JWT issued for
  another tenant than requested is refused.
- **Internal address:** inside the installation a service calls the
  platform at its internal address, never through the public address of a
  tenant (note "Tenancy", section Addressing, in the vault). Pass
  `internalUrl` (`https://<platform.internalAddress>`, e.g.
  `https://fundus-platform:3000`) to `createServiceCredentials` and
  `createPlatformClient`, with a `fetch` that presents the service's client
  certificate of the internal authority:

  ```ts
  import { createMtlsFetch } from "@fundusstack/mtls";

  // identity: the service's certificate, key and the internal authority (loadTlsIdentity).
  const mtls = createMtlsFetch(identity.value);
  if (mtls === undefined) throw new Error("No client certificate for the internal address.");
  const fetch = async (request: Request) =>
    mtls.fetch(request.url, {
      method: request.method,
      headers: request.headers,
      redirect: "manual",
      ...(request.body === null ? {} : { body: new Uint8Array(await request.arrayBuffer()) }),
    });
  const internalUrl = "https://fundus-platform:3000";
  const credentials = createServiceCredentials({
    platformUrl,
    internalUrl,
    serviceSlug,
    authentication,
    fetch,
  });
  const platform = createPlatformClient({
    platformUrl,
    internalUrl,
    transport: credentials.exchange(jwt),
    fetch,
  });
  ```

  The token requests and every call then go to that origin; the platform
  takes the tenant from the JWT. A credential is still sent only when its
  `iss` is a tenant of `platformUrl`. An `internalUrl` that is not `https`
  is refused (`bad_request`), and so is one for `moduleFetch`.

- **Module in the browser:** `moduleFetch(usePlatform().fetch)` sends the
  requests through the platform's `fetch`, which carries the session; the
  module never sees a token. `platformUrl` must be the origin
  the page runs on (`location.origin`); another origin is refused when the
  client is created, and every request goes to that origin, whatever path
  it has. Redirects are refused here too. Event delivery needs a server
  transport, so `events.publish` is refused (`forbidden`).
- **Tenant routing:** requests go to the origin of the token's `iss` (the
  tenant issuer). It must be the host of `platformUrl` or a direct subdomain
  of it with the same scheme, so a token never leaves the platform.
  Redirects are not followed, so a request body never leaves it either.

## Resources

| Call                                     | Operation                                                                                                                      |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `authz.evaluate({ checks })`             | `POST /authz/evaluations`, or `/authz/subject-evaluations` when a check names a `subject`; 1 to 500 checks, one `boolean` each |
| `authz.check({ resource, permission })`  | One check through the same operation                                                                                           |
| `authz.listResources({ type, ... })`     | `GET /authz/resources`, or `/authz/subject-resources` with a `subject`; an async iterable of ids over every page               |
| `authz.listRelationships(filter)`        | `GET /authz/relationships`; an async iterable of relationships over every page                                                 |
| `authz.updateRelationships({ updates })` | `POST /authz/relationship-updates`, atomic; returns `{ zedToken }` (`Fundus-ZedToken`)                                         |
| `authz.deleteRelationships(filter)`      | `DELETE /authz/relationships`, `resourceType` required; returns `{ zedToken }`                                                 |
| `events.publish(event)`                  | `POST /events` with an outbox `IEventEnvelope`; `{ status: "created" \| "alreadyAccepted", id }`                               |
| `deletionConfirmations.get`, `.confirm`  | `GET /deletion-confirmations/{id}`, `POST /deletion-confirmations` (see Deletion)                                              |

Reads take `consistency`: `{ kind: "full" }` or
`{ kind: "atLeastAsFresh", zedToken }`, sent as `Fundus-Consistency`.
Resources and subjects are written as the API does: `mcp_gateway/server:srv_1`,
`team:tea_1#member`. Relationship writes of a state change belong in the
product's outbox, together with the data change.

The platform decides by the permissions of the JWT's `sub`. Writing and
deleting relationships and publishing events need the service's own JWT
(`forTenant`): an exchanged or forwarded JWT of a user is `403`. Naming a
`subject` needs `platform.check_access`, which holders of
`platform.view_access` and the services enabled for the tenant have.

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
| `permissions.list`, `.page`, `.get`                           | `GET /organization/permissions`, `/permissions/{id}`                            |
| `permissions.assignees(id)`, `.assigneesPage(id, input?)`     | `GET /organization/permissions/{id}/relationships/assignees`                    |
| `roles.list`, `.page`, `.get`, `.assignees`, `.assigneesPage` | `GET /organization/roles`, `/roles/{id}`, `/roles/{id}/relationships/assignees` |

Lists take `{ filter, sort?, pageSize? }`: `filter` holds the API's
`filter[…]` parameters by name, list values match any of them
(`status: ["active"]`, `managedBy: [null]` for platform-managed records),
`search` is a string. `list` is an async iterable over every page; `page`
reads one page and returns `{ items, after }`, the `after` to pass for the
next one. Resources come back flat, `{ id, ...attributes }`, parsed with a
zod schema of their attributes as the OpenAPI document describes them: an
attribute of the wrong type is a malformed answer (`internal`, `502`), one
the document does not name is dropped. Members and
assignees as `{ type, id }` (assignees with `shouldIncludeSubteams` and
`assignedAt`). Ids must be platform ids (UUIDs, permissions
`<slug>.<name>`), filter lists non-empty with values that are neither
blank nor hold a comma; anything else is refused (`bad_request`) before
anything is sent. A next link without a cursor, or a cursor the platform
already gave, is a malformed answer (`internal`, `502`). `page` and `get`
take `{ signal }` to abort the request.

**Managing service accounts** (`platform.manage_service_accounts`; roles and
permissions need `platform.manage_access`):

| Call                                                                                   | Operation                                                                                     |
| -------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `serviceAccounts.create({ name, ownerId, description?, expiresAt?, idempotencyKey? })` | `POST /organization/service-accounts`                                                         |
| `serviceAccounts.update({ serviceAccount, changes })`                                  | `PATCH …/{id}` with `If-Match`: rename, `status: "suspended"` or `"active"`                   |
| `serviceAccounts.delete(serviceAccount)`                                               | `DELETE …/{id}` with `If-Match`; its credentials are revoked                                  |
| `serviceAccounts.credentials.list(id)`, `.page(id, input?)`                            | `GET …/{id}/credentials`: the client secrets and public keys not revoked, never their secrets |
| `serviceAccounts.credentials.create({ serviceAccountId, name, kind?, publicKey? })`    | `POST …/{id}/credentials` → `{ credential, secret? }`; a client secret is shown this once     |
| `serviceAccounts.credentials.revoke({ serviceAccountId, credentialId })`               | `DELETE …/{id}/credentials/{credentialId}`                                                    |
| `serviceAccounts.roles(id)`, `.permissions(id)`, `.rolesPage`, `.permissionsPage`      | `GET …/{id}/relationships/roles`, `/permissions`: direct assignments `{ id }`, paged          |
| `serviceAccounts.addRoles`, `.removeRoles`, `.addPermissions`, `.removePermissions`    | `POST`/`DELETE` of the same linkage, `{ serviceAccountId, ids }`                              |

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

### Customer services

The organisation's customer services (services it runs itself, registered with the gateway). Every call needs
`platform.manage_services`.

| Call                                                | Operation                                                                                  |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `customerServices.list`, `.page`                    | `GET /organization/customer-services`, by slug                                             |
| `customerServices.get(id)`                          | `GET /organization/customer-services/{id}`, with its `etag`                                |
| `customerServices.create(input)`                    | `POST /organization/customer-services`; `409` `customer_service_slug_taken`, `422`         |
| `certificateAuthority.get()`                        | `GET /organization/certificate-authority`: the certificate of the organisation's authority |
| `customerServices.update(id, { etag, ...changes })` | `PATCH /organization/customer-services/{id}` with `If-Match`; `status` disables or enables |
| `customerServices.delete(id, { etag })`             | `DELETE /organization/customer-services/{id}` with `If-Match`                              |

A slug starts with `x-`, never changes and is unique in the organisation. `url` must be `https`;
`certificateAuthority` is the PEM of the certificate authority of the server certificate. The read-only
`manifestState` (`pending`, `valid`, `invalid`, `unreachable`), `manifestReason` (when invalid or unreachable) and
`manifestFetchedAt` say what the platform last read from the service's manifest.

### Gateway routes

The routes of the calling service to targets outside the installation, which signed-in users and service accounts of
the organisation reach at `/api/<slug>/v1/proxy/<target>/…` through the gateway, with a JWT whose `aud` is
`<slug>/<target>`; the target verifies it. Server transports only, with the service's own credential (client
credentials); every other credential is `403`. A route is off until it is switched on.

| Call                                             | Operation                                                                       |
| ------------------------------------------------ | ------------------------------------------------------------------------------- |
| `gatewayRoutes.list`, `.page`                    | `GET /gateway-routes`, the service's own, by target                             |
| `gatewayRoutes.get(id)`                          | `GET /gateway-routes/{id}`, with its `etag`                                     |
| `gatewayRoutes.create(input)`                    | `POST /gateway-routes`; `409` `conflict` for a target it has a route to, `422`  |
| `gatewayRoutes.update(id, { etag, ...changes })` | `PATCH /gateway-routes/{id}` with `If-Match`; `isEnabled` switches it on or off |
| `gatewayRoutes.delete(id, { etag })`             | `DELETE /gateway-routes/{id}` with `If-Match`                                   |

### Customer modules, local modules and the module list

The user interface modules of the organisation (`IModule federation` in the vault).

| Call                                               | Operation                                                                                                      |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `modules.list`, `.page`                            | `GET /organization/modules`: the modules the host loads, in their fixed order; needs `platform.view_directory` |
| `customerModules.list`, `.page`                    | `GET /organization/customer-modules`, in the order of registration; needs `platform.manage_modules`            |
| `customerModules.get(id)`                          | `GET /organization/customer-modules/{id}`, with its `etag`                                                     |
| `customerModules.create(input)`                    | `POST /organization/customer-modules`; `409` `customer_module_slug_taken`, `422`                               |
| `customerModules.update(id, { etag, ...changes })` | `PATCH /organization/customer-modules/{id}` with `If-Match`; `status` switches the module off or on            |
| `customerModules.delete(id, { etag })`             | `DELETE /organization/customer-modules/{id}` with `If-Match`                                                   |
| `localModules.list`, `.page`                       | `GET /auth/local-modules`: the signed-in user's own; needs `platform.develop_modules`                          |
| `localModules.get(id)`                             | `GET /auth/local-modules/{id}`, with the `etag` a change or a deletion needs                                   |
| `localModules.create(input)`                       | `POST /auth/local-modules`; `409` `local_module_slug_taken`, `422`                                             |
| `localModules.update(id, { etag, ...changes })`    | `PATCH /auth/local-modules/{id}` with `If-Match`; `isEnabled` switches the module on or off                    |
| `localModules.delete(id, { etag })`                | `DELETE /auth/local-modules/{id}` with `If-Match`                                                              |

A customer module's slug starts with `x-`, never changes and is unique in the organisation; its `url` must be `https`.
A local module's `url` must be `http` or `https` on `localhost` or `127.0.0.1` with a port. The module list gives no
address: the browser loads a module only through the module proxy.

### In-app notifications

The signed-in user's own notifications, which the platform derives from the events of products
(`Webhooks and realtime` in the vault). No operation creates one.

| Call                                       | Operation                                                                    |
| ------------------------------------------ | ---------------------------------------------------------------------------- |
| `notifications.list`, `.page`              | `GET /auth/notifications`, newest first (`sort: "createdAt"`: oldest first)  |
| `notifications.get(id)`                    | `GET /auth/notifications/{id}`, with its `etag`                              |
| `notifications.update(id, { etag, read })` | `PATCH /auth/notifications/{id}` with `If-Match`; marks it as read or unread |

`title` and `body` are in the user's language, and `link`, when the product names one, is the path of the page in
the console the notification is about. `filter: { isRead: false }` lists the unread ones. Another user's
notification is `404`; a change in between is `412`.

The operations accept a session only, so only a client with the `moduleFetch` transport can call them; with
the JWT of a service the platform answers `401` (`unauthenticated`). There are no React hooks
for them yet.

### Webhooks

The organisation's webhook subscriptions and their delivery log. Every call needs `platform.manage_webhooks`;
without it lists are empty and single resources `not_found`.

| Call                                                    | Operation                                                                              |
| ------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `webhookSubscriptions.list`, `.page`                    | `GET /webhook-subscriptions`, oldest first                                             |
| `webhookSubscriptions.get(id)`                          | `GET /webhook-subscriptions/{id}`, with its `etag`                                     |
| `webhookSubscriptions.create(input)`                    | `POST /webhook-subscriptions`; `{ subscription, secret }`, the secret shown only now   |
| `webhookSubscriptions.update(id, { etag, ...changes })` | `PATCH /webhook-subscriptions/{id}` with `If-Match`; `status` disables or enables      |
| `webhookSubscriptions.rotateSecret(id)`                 | `POST /webhook-subscriptions/{id}/rotate-secret`; `{ subscription, secret }`           |
| `webhookSubscriptions.delete(id, { etag })`             | `DELETE /webhook-subscriptions/{id}` with `If-Match`, with its delivery log            |
| `webhookDeliveries.list`, `.page`, `.get`               | `GET /webhook-deliveries`, `/deliveries/{id}`, newest first, kept 30 days by default   |
| `webhookDeliveries.redeliver(id, { idempotencyKey })`   | `POST /webhook-deliveries/{id}/redeliver`; `409` `subscription_disabled` when disabled |

Subscriptions read on their own (`get`, `update`, `create`, `rotateSecret`)
carry the `etag` that the next `update` or `delete` needs; a change in
between is `412`. Deliveries carry `subscriptionId` and `redeliveryOf`
(`null` for the first delivery of an event).

`create` and `rotateSecret` send no `Idempotency-Key`: the platform would
keep the answer, secret included, to replay it. Keep the returned secret
out of caches (for example TanStack's mutation cache) once it was shown.

### Identity providers

The organisation's OIDC identity providers for single sign-on. Every call needs
`platform.manage_identity_providers`; without it lists are empty and single resources `not_found`.

| Call                                                 | Operation                                                                                                                                        |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `identityProviders.list`, `.page`                    | `GET /identity-providers`                                                                                                                        |
| `identityProviders.get(id)`                          | `GET /identity-providers/{id}`, with its `etag`                                                                                                  |
| `identityProviders.create(input)`                    | `POST /identity-providers`; `409` `conflict` for the same issuer and client id                                                                   |
| `identityProviders.update(id, { etag, ...changes })` | `PATCH /identity-providers/{id}` with `If-Match`; `clientSecret` replaces the old                                                                |
| `identityProviders.delete(id, { etag })`             | `DELETE /identity-providers/{id}` with `If-Match`                                                                                                |
| `identityProviders.test(id)`                         | `POST /identity-providers/{id}/test`: each check (discovery, issuer, endpoints, signing keys), passed or failed with a `reason`; changes nothing |

`clientSecret` is write-only: no answer contains it, only `clientSecretUpdatedAt`. Disabling or deleting the
last active provider while single sign-on is enforced is `409` `identity_provider_required`. `redirectUri` is
the URL to register at the provider.

### Events

`events.publish(event, { idempotencyKey? })` takes a `IDeliverableEvent`: an `IEventEnvelope` with object
`data`, whose `type` starts with the product's slug. Every credential used for a
delivery, a retry's included, must belong to the event's tenant, or nothing
is sent; the actor goes with `type`, `id` and `act` only (events carry ids, not
names). The platform takes the tenant and the service from the token and
assigns the event's id, so the `id` of the envelope is not sent: it is the
default of the `Idempotency-Key`, which stays the same for every retry. Only
`201` and `200` with an id count as delivered; `id` is that of the platform.

## Deletion

Nothing a service holds is deleted by the platform, so the platform asks: it
delivers `platform.tenant.purge_due` when a tenant is being deleted for good,
and `platform.product.purge_due` when the data of a disabled product is. It
removes its own part only once every service concerned has confirmed, and
repeats the event every 24 hours until then. Both cannot be undone.

A service subscribes to the two events and passes each delivery, after its
signature was verified, to `handleDeletionEvent`:

```ts
const handled = await handleDeletionEvent({
  event,
  platformUrl,
  serviceSlug: "notes",
  credentials, // createServiceCredentials
  deleteData: async (tenantId) => deleteEverythingOf(tenantId), // an IResult
});
// Answer the delivery with an error when !handled.isOk, so it comes again.
```

`deleteData` deletes everything the service holds of the tenant: rows, files,
search entries and caches, also what it keeps elsewhere. The permissions and
relationships in the platform are the platform's to remove. It must be safe to
run twice and for a tenant the service holds nothing of, and answers `ok` only
once all of it is gone. Every other event is `ignored`.

The contract feature `deletion` of `@fundusstack/testing` checks all this.

A product's data is deleted only when the event names the service and the
platform says that the deletion still runs: a delivery that arrives late or a
second time, when the product may be enabled again, deletes nothing
(`notPending`, `alreadyDone`). A `404` or `invalid_target` afterwards means that
the platform waits for nothing any more.

## Operators

Operators are configuration of the platform (`platform.operators`), not rows,
so the platform derives each operator's id from its address. That id is the
`actor.id` of the events an operator causes (`actor.type` `operator`). A
service that reads the same addresses, such as the history of the operator
console, maps an id back to an address with `operatorIdOf`:

```ts
import { operatorIdOf } from "@fundusstack/platform-sdk";

const byId = new Map(
  await Promise.all(operators.map(async (email) => [await operatorIdOf(email), email] as const)),
);
const operator = event.actor.type === "operator" ? byId.get(event.actor.id) : undefined;
```

## Errors

A JSON:API error document becomes an `IApiError` with the `code` and `detail`
of its first error and the HTTP status; `errors` holds every error object in
the shape `@fundusstack/server` writes, `retryAfter` the seconds of
`Retry-After`. An invalid id or filter is `bad_request` before anything is
sent. A transport's `credential()` returns an `IResult` too; a credential that
cannot be had or belongs to another tenant fails the request with its error,
and a malformed JWT given to `exchange` fails on the first call. OAuth errors of the token endpoint map `invalid_client` to
`unauthenticated` and `invalid_target` (the service is not enabled for the tenant) to
`forbidden`, and keep `Retry-After` too. A platform that cannot be reached
or answers with a redirect is `unavailable` (`503`); a success answer that is
not the documented body is `internal` (`502`).

## Types

`src/generated/v1.ts` is generated, never edited:
`pnpm --filter @fundusstack/platform-sdk openapi:export` regenerates it from
the snapshot, and `pnpm openapi:check` fails when it is out of date.

## React hooks

`@fundusstack/platform-sdk/react` wraps the organisation, identity-provider and webhook resources in
TanStack Query hooks. `react` and `@tanstack/react-query` are optional peer
dependencies, shared singletons of the platform.

```tsx
import { createPlatformClient, moduleFetch } from "@fundusstack/platform-sdk";
import { PlatformClientProvider, useUsers } from "@fundusstack/platform-sdk/react";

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

| Hook                                                              | Reads                                                               |
| ----------------------------------------------------------------- | ------------------------------------------------------------------- |
| `useUsers`, `useTeams`, `useServiceAccounts`, `useApplications`   | A list as an infinite query, one page a fetch                       |
| `usePermissions`, `useRoles`                                      | The same                                                            |
| `useServiceAccountCredentials`                                    | The credentials of a service account, the same                      |
| `useServiceAccountRoles`, `useServiceAccountPermissions`          | The direct assignments of a service account                         |
| `useUser`, `useTeam`, `useServiceAccount`, `useApplication`       | One resource by id                                                  |
| `usePermission`, `useRole`                                        | The same                                                            |
| `useTeamMembers`, `usePermissionAssignees`, `useRoleAssignees`    | Members and assignees as infinite queries                           |
| `useCustomerServices`                                             | Customer services, paged                                            |
| `useCustomerService`                                              | One customer service with its `etag`                                |
| `useCertificateAuthority`                                         | The certificate of the organisation's authority                     |
| `useCustomerModules`, `useLocalModules`, `useModules`             | Customer modules, local modules and the module list, paged          |
| `useCustomerModule`                                               | One customer module with its `etag`                                 |
| `useWebhookSubscriptions`, `useWebhookDeliveries`                 | Webhook subscriptions and deliveries, paged                         |
| `useIdentityProviders`                                            | OIDC identity providers, paged                                      |
| `useIdentityProvider`                                             | One identity provider with its `etag`                               |
| `useTestIdentityProvider`                                         | A mutation that tests an identity provider; its data are the checks |
| `useWebhookSubscription`                                          | One subscription with its `etag`                                    |
| `PlatformClientProvider`, `usePlatformClient`, `platformQueryKey` | Client and tenant for the hooks, query keys                         |

Hooks with an id wait while it is `undefined`. Every query key starts with
`["fundus-platform", tenantId, principalId]`: answers depend on the
principal's permissions, so cached answers never cross tenants or
principals. When the session changes, pass the new principal (and remove
the old principal's queries, `queryClient.removeQueries({ queryKey:
platformQueryKey(oldScope) })`); after a change,
`queryClient.invalidateQueries({ queryKey: platformQueryKey(scope, "users") })`
refetches one resource. Queries pass TanStack's `signal`, so a cancelled
query aborts its request. A hook throws the error of a failed result as a
`FundusError`, the way TanStack Query takes a failure; `valueOrThrow(result)`
does the same in a host's or module's own `queryFn` and `mutationFn`.

The entry is `src/react.ts`; the hooks are in `src/hooks/`, the provider and its context in
`src/providers/`, and their types (`IPlatformClientScope`, `IPlatformQueryScope`,
`IPlatformClientProviderProps`) in `src/interfaces/`, as policy 07 lays them out.

## Tests

`pnpm test` runs the tests in `test/`. They import the package only by its name
`@fundusstack/platform-sdk`, as its consumers do. MSW plays the platform.
