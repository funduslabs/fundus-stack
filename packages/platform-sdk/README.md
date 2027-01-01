# @fundusstack/platform-sdk

The basics of every Fundus package and product, and the access to the platform. Nothing here needs Node.js, so every
path runs in a browser too.

| Import path                              | Contents                                                                               |
| ---------------------------------------- | -------------------------------------------------------------------------------------- |
| `@fundusstack/platform-sdk`              | The client of the platform API, described first below                                  |
| `@fundusstack/platform-sdk/react`        | Its [React hooks](#react-hooks)                                                        |
| `@fundusstack/platform-sdk/core`         | Results, errors, IDs, configuration, logging and the event envelope ([`/core`](#core)) |
| `@fundusstack/platform-sdk/api`          | What every client of a JSON:API builds on ([`/api`](#api))                             |
| `@fundusstack/platform-sdk/manifest`     | The manifest every product serves ([`/manifest`](#manifest))                           |
| `@fundusstack/platform-sdk/secrets`      | Reading and writing `secret://` references ([`/secrets`](#secrets-1))                  |
| `@fundusstack/platform-sdk/tsconfig/...` | The shared TypeScript configurations ([`/tsconfig`](#tsconfig))                        |

Each path has its own module in `src/modules/`. The client of the platform API is hand-written and domain-shaped, on types that
`scripts/generateOpenApiTypes.ts` generates from the platform's OpenAPI snapshot (`apps/service-platform/openapi/v1.json`),
requests made with `openapi-fetch`. Every method returns an `IResult` whose
error is an `IApiError` of `@fundusstack/platform-sdk/api` (re-exported here); `list`
yields one result per item. Nothing throws. The
JSON:API client core (error mapping, resources, pages, filters, `moduleFetch`)
is [`@fundusstack/platform-sdk/api`](#api); the types and
`moduleFetch` it shares are re-exported here.

| Export                                  | Purpose                                                                                                                         |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `createPlatformClient`                  | `createPlatformClient({ platformUrl, demoPlatformUrl?, transport, fetch?, traceparent? })` → `{ authz, … }`                     |
| `createServiceCredentials`              | The JWTs of a service: `.forTenant` for itself, `.exchange` for its caller, `.forUser`                                          |
| `moduleFetch`                           | Transport of a product module in the browser: `moduleFetch(usePlatform().fetch)`                                                |
| `createSecretClient`                    | Resolves the secrets bound to a service and caches them in memory (see [Secrets](#secrets))                                     |
| `createSecretBinder`                    | Binds the secrets a service's objects reference, for the user who saves them                                                    |
| `createRequireFeature`                  | Refuses the features a service declares as off in demos (see [Features that are off in demos](#features-that-are-off-in-demos)) |
| `operatorIdOf`                          | `await operatorIdOf(email)`: the id of an operator, its `actor.id` in events                                                    |
| `IClientTransport`                      | What `transport` takes: a `IPlatformTransport` (server) or a `IModuleFetchTransport`                                            |
| `paths`, `components`, `operations`     | The generated OpenAPI types                                                                                                     |
| `IUser`, `ITeam`, `IRole`, ...          | Domain types of the resources: the `id` and the attributes, flat                                                                |
| `IConsistency`, `IPermissionCheck`, ... | Input and result types of the resources                                                                                         |

The sub-path `@fundusstack/platform-sdk/react` holds the TanStack Query hooks
(see [React hooks](#react-hooks)).

## Transports

The transport is chosen when the client is created (G-0012 §11.3). A service
gets every JWT it sends from the token endpoint, as its own service account
(policy § 9.7); it never sends on the JWT it received.

```ts
import { createPlatformClient, createServiceCredentials } from "@fundusstack/platform-sdk";

// Once per process: the secret referenced in fundus.config.yaml
// (secret: "${env:GATEWAY_PLATFORM_SECRET}"), or a private key for private_key_jwt.
const credentials = createServiceCredentials({
  platformUrl,
  serviceSlug: "gateway",
  authentication: { clientSecret },
});

// For the caller of the request being handled: the JWT the service received and verified is exchanged.
// `traceparent` sends the request span with every call, so the platform continues the trace (policy § 10.7 (2)).
const platform = createPlatformClient({
  platformUrl,
  transport: credentials.exchange(receivedJwt),
  traceparent: () => formatTraceparent(fields.trace), // of @fundusstack/server-sdk/http
});

// For the service itself, outside a request, in one tenant.
const tenantPlatform = createPlatformClient({ platformUrl, transport: credentials.forTenant(tenantId) });

// A JWT for another service of the installation, sent by the service's own HTTP client.
const { token } = await credentials.exchange(receivedJwt, { audience: "wiki" }).credential();

// For a user outside a request, a scheduled job say: needs private_key_jwt and the user's delegation.
const keyed = createServiceCredentials({
  platformUrl,
  serviceSlug: "gateway",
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
  import { createMtlsFetch } from "@fundusstack/server-sdk/mtls";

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
  `iss` is a tenant of `platformUrl` or `demoPlatformUrl`. An `internalUrl` that is not `https`
  is refused (`bad_request`), and so is one for `moduleFetch`.

- **Module in the browser:** `moduleFetch(usePlatform().fetch)` sends the
  requests through the platform's `fetch`, which carries the session; the
  module never sees a token. `platformUrl` must be the origin
  the page runs on (`location.origin`); another origin is refused when the
  client is created, and every request goes to that origin, whatever path
  it has. Redirects are refused here too. Event delivery needs a server
  transport, so `events.publish` is refused (`forbidden`).
- **Tenant routing:** requests go to the origin of the token's `iss` (the
  tenant issuer). It must be the host of `platformUrl`, a direct subdomain
  of it, or a direct subdomain of `demoPlatformUrl`, with the same scheme and port, so a token never leaves the platform.
  Redirects are not followed, so a request body never leaves it either.

### An installation with a domain for demos

An installation can have its demos below a domain of their own (`platform.demos.baseDomain` of `service-platform`), beside
the domain of its other tenants or below it. A service that works for demos has to know both, or the SDK refuses every
call for a demo (`unauthenticated`) before it is sent:

```ts
const platform = createPlatformClient({
  platformUrl: "https://dev.example.com", // https://<platform.baseDomain>
  demoPlatformUrl: "https://demo.example.com", // https://<platform.demos.baseDomain>
  transport: credentials.forTenant(tenantId),
});
```

What a service has to do:

1. **Configuration:** take the URL of the domain as an optional setting of its own, with the scheme and port that tenants
   are reached at. Without it nothing changes.
2. **Pass `demoPlatformUrl` everywhere it passes `platformUrl` to one of these:** `createPlatformClient`,
   `createSecretClient`, `createSecretBinder`, `handleDeletionEvent`, and `platformEventTarget` and
   `platformRelationshipTarget` of `@fundusstack/server-sdk/events`. A service that no demo uses needs it for
   `handleDeletionEvent` too: the platform waits for its confirmation before it deletes a demo.
3. **Change nothing else:** `createServiceCredentials` and `createPlatformJwtVerifier` ask the platform at one address,
   which takes every tenant. The issuer to expect in a JWT is still that of its tenant (`https://<tenant-host>/`); a check
   of its own that compares a host with the base domain has to accept both domains, as below.

Accepted are the host of `platformUrl` and the direct subdomains of both domains. Everything else is refused: a deeper
level (`a.b.demo.example.com`), a name that only ends alike (`evil-demo.example.com`), another scheme or port, and the
domain of the demos itself, which is no tenant.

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
Resources and subjects are written as the API does: `gateway/server:srv_1`,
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

| Call                                                          | Operation                                                                                                           |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `users.list(input?)`, `.page(input?)`, `.get(id)`             | `GET /organization/users`, `/users/{id}`                                                                            |
| `teams.list`, `.page`, `.get`                                 | `GET /organization/teams`, `/teams/{id}`                                                                            |
| `teams.members(id)`, `.membersPage(id, input?)`               | `GET /organization/teams/{id}/relationships/members`: direct members, each with its `access`: roles and permissions |
| `serviceAccounts.list`, `.page`, `.get`                       | `GET /organization/service-accounts`, `/service-accounts/{id}`                                                      |
| `applications.list`, `.page`, `.get`                          | `GET /organization/applications`, `/applications/{id}` (OAuth clients)                                              |
| `permissions.list`, `.page`, `.get`                           | `GET /organization/permissions`, `/permissions/{id}`                                                                |
| `permissions.assignees(id)`, `.assigneesPage(id, input?)`     | `GET /organization/permissions/{id}/relationships/assignees`                                                        |
| `roles.list`, `.page`, `.get`, `.assignees`, `.assigneesPage` | `GET /organization/roles`, `/roles/{id}`, `/roles/{id}/relationships/assignees`                                     |

Lists take `{ filter, sort?, pageSize? }`: `filter` holds the API's
`filter[…]` parameters by name, list values match any of them
(`status: ["active"]`, `managedBy: [null]` for platform-managed records),
`search` is a string. `list` is an async iterable over every page; `page`
reads one page and returns `{ items, after }`, the `after` to pass for the
next one. Resources come back flat, `{ id, ...attributes }`, parsed with a
zod schema of their attributes as the OpenAPI document describes them: an
attribute of the wrong type is a malformed answer (`internal`, `502`), one
the document does not name is dropped. A team also has its `parentId`, a role
its `permissionIds`; lists add the `counts` of a team and the `assigneeCounts`
of a role. Members and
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

The organisation's customer services (services it runs itself, registered with the proxy). Every call needs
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

### Proxy routes

The routes of the calling service to targets outside the installation, which signed-in users and service accounts of
the organisation reach at `/api/<slug>/v1/proxy/<target>/…` through the proxy, with a JWT whose `aud` is
`<slug>/<target>`; the target verifies it. Server transports only, with the service's own credential (client
credentials); every other credential is `403`. A route is off until it is switched on.

| Call                                           | Operation                                                                     |
| ---------------------------------------------- | ----------------------------------------------------------------------------- |
| `proxyRoutes.list`, `.page`                    | `GET /proxy-routes`, the service's own, by target                             |
| `proxyRoutes.get(id)`                          | `GET /proxy-routes/{id}`, with its `etag`                                     |
| `proxyRoutes.create(input)`                    | `POST /proxy-routes`; `409` `conflict` for a target it has a route to, `422`  |
| `proxyRoutes.update(id, { etag, ...changes })` | `PATCH /proxy-routes/{id}` with `If-Match`; `isEnabled` switches it on or off |
| `proxyRoutes.delete(id, { etag })`             | `DELETE /proxy-routes/{id}` with `If-Match`                                   |

### Certificate authorities of addresses

The certificate authorities the calling service registered for `https` origins outside the installation. For calls of
the organisation to exactly that origin, through the way out and the module proxy, the proxy checks the server
certificate against the registered authority instead of the public ones. Server transports only, with the service's own
credential (client credentials); every other credential is `403`. An origin has one entry per organisation, whichever
service registered it. `certificateAuthority` is `null` for a server with a certificate of a public authority. With
`isBlocked: true`, and while the product of the service is disabled, the proxy refuses every call of the organisation to the
origin with `outbound_address_blocked`. A platform of a version before 0.92.0 answers no `isBlocked` and refuses `null` with
`400`.

| Call                                                             | Operation                                                                                                 |
| ---------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `addressCertificateAuthorities.list`, `.page`                    | `GET /address-certificate-authorities`, the service's own, by origin                                      |
| `addressCertificateAuthorities.get(id)`                          | `GET /address-certificate-authorities/{id}`, with its `etag`                                              |
| `addressCertificateAuthorities.create(input)`                    | `POST /address-certificate-authorities`; `409` `conflict` for an origin that has an entry, `422`          |
| `addressCertificateAuthorities.update(id, { etag, ...changes })` | `PATCH /address-certificate-authorities/{id}` with `If-Match`; replaces the authority, blocks or unblocks |
| `addressCertificateAuthorities.delete(id, { etag })`             | `DELETE /address-certificate-authorities/{id}` with `If-Match`                                            |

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

The contract feature `deletion` of `@fundusstack/testing-sdk` checks all this.

A product's data is deleted only when the event names the service and the
platform says that the deletion still runs: a delivery that arrives late or a
second time, when the product may be enabled again, deletes nothing
(`notPending`, `alreadyDone`). A `404` or `invalid_target` afterwards means that
the platform waits for nothing any more.

## Secrets

A service stores only references, `secret://<folder>/<NAME>`. The platform
gives it the value of a secret that is **bound** to it. Both helpers are for
servers; create each once per process.

```ts
import { createSecretBinder, createSecretClient } from "@fundusstack/platform-sdk";

// `connection`: platformUrl, and demoPlatformUrl, internalUrl, fetch and traceparent as above.
const secrets = createSecretClient({ ...connection, credentials });
const binder = createSecretBinder({
  ...connection,
  credentials,
  serviceAccountId: "gateway", // the slug, or the account id of a customer service
  // Every secret:// of the stored object, in all its fields; [] when there is no such object.
  readReferences: ({ tenantId, object }) => referencesOfServer(tenantId, object),
});
```

### Resolving

```ts
const secret = await secrets.resolve("secret://mcp/github/TOKEN", { tenantId, signal });
if (!secret.isOk) return secret; // secret_not_bound, secret_source_unavailable, …
use(secret.value.value);
const smtp = await secrets.resolveDeclared("SMTP_PASSWORD", { tenantId }); // declared in the manifest
```

- **Requests:** the service resolves as itself (`forTenant`), never for a
  user. Secrets asked for in the same turn of the event loop
  (`Promise.all`) go out together, at most 100 in a request. Everyone who
  asks for the same secret meanwhile shares one request; `signal` ends only
  the wait of its caller.
- **Cache:** in the memory of the process only, never in Valkey or on disk.
  A value is used for `ttlMs` (60 s) without asking again. Failures are not
  cached.
- **Outage (stale-if-error):** when the platform or the source of the
  secret cannot answer (unreachable, no answer within `timeoutMs` (15 s),
  `5xx`, `429`), the earlier value is used until it is `staleIfErrorMs`
  (15 min) old, counted from the request that read it. The platform is asked
  again every 5 s, or after its `Retry-After`, at most `ttlMs`.
- **Refusal:** every other error is an answer and drops the value at once:
  not bound, gone, forbidden, the service's own credential refused, the tenant
  suspended or being deleted, and also `secret_decryption_failed`,
  `secret_source_auth_failed` and `secret_source_rejected`, although their
  status is `5xx`.
- **`version`** changes with every new value. It is absent for a secret of a
  secret source, so do not rely on it.
- **Secrecy:** `value` is not enumerable. `JSON.stringify`, a log entry, a
  spread copy and `util.inspect` leave it out, and no error quotes an answer.
  Once you copy the value into a header or a string, that is over: pass it to
  `redactSecrets(entry, { secrets: [value] })` of `@fundusstack/server-sdk/secrets`
  before you log anything that may hold it.

The client fits `ISecretResolver` of `@fundusstack/server-sdk/secrets`.

### Events and replicas

Pass every verified delivery to `secrets.handleEvent(event)`. It drops the
secret of `platform.secret.updated`, `platform.secret.deleted` and
`platform.secret_binding.deleted`, and all secrets of the tenant on
`platform.secret_source.updated`, `platform.product.disabled`,
`platform.product.purge_due` and `platform.tenant.purge_due`; it ignores the rest. An answer that is still
on its way when the event arrives is not cached. The service has to be an
internal subscriber of these types (`platform.internalSubscribers`).

The platform posts an event **once per service**, so only one replica
receives it. That replica has to pass it on to the others, for example with
Valkey pub/sub. The event holds no value, so it may travel this way:

```ts
await valkey.publish("notes:secret-events", JSON.stringify({ type, tenantId, data })); // the route
subscriber.on("message", (_channel, text) => secrets.handleEvent(JSON.parse(text))); // every replica
```

Publish before the route answers `2xx`, so a failed publish is delivered
again. A replica that misses an event, or a service that passes none on, uses
the old value for at most `ttlMs` while the platform answers, and for at most
`staleIfErrorMs` during an outage. A changed value in a secret source
causes no event. The platform keeps such a value in memory as well, so its times
(`durations.secretSourceCache`, `durations.secretSourceStale`) come on top.

### Binding the secrets of an object

```ts
const saved = await binder.save({
  tenantId,
  object: `gateway/server:${server.id}`,
  references: [server.tokenReference, server.headerReference], // of all fields, as they will be stored
  user: credentials.exchange(receivedJwt),
  save: () => updateServer(server), // an IResult, in one transaction
});
if (!saved.isOk) return saved; // nothing was saved
if (!saved.value.settled.isOk) logger.warn("…"); // saved, but a binding too many may remain

await deleteServer(server.id); // deleting: first the object, then its bindings
await binder.settle({ tenantId, object: `gateway/server:${server.id}` });
```

An object has one binding per secret, however many of its fields name it. A
new object needs its id before it is saved. `save` binds what is new for
the user, who needs `use` on it (secrets that stay are not checked again),
runs `save`, and ends the bindings that the stored object no longer needs as
the service itself. A binding that exists (`secret_binding_exists`) is done.

| What fails                              | What happens                                                                                                                                                           |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Binding a secret                        | Nothing is saved; what was bound before it is ended again; the error is returned                                                                                       |
| `save`, after the secrets were bound    | The new bindings are ended, the old ones stay, the error of `save` is returned. `readReferences` decides, so a save that was committed all the same keeps its bindings |
| Ending the bindings, after the save     | The object stays saved, `settled` holds the error. The old secret stays bound until `settle` or the next save succeeds                                                 |
| The process, between binding and saving | The new bindings stay until `settleAll`                                                                                                                                |

So a failure leaves a binding too many, never a stored reference without
one. A binding too many keeps its secret from being deleted: run
`binder.settleAll({ tenantId })` now and then for each tenant. It ends the
bindings of objects that no longer reference the secret, except those younger
than an hour (`minAgeMs`), whose object may just be being saved.

`readReferences` has to read what is committed, from the primary database,
and has to fail when it cannot read everything: what it leaves out is unbound.
Two saves of one object at the same time are safe when they run in turn, for
example under a lock. Without one, each save checks its bindings again after
it was saved, which leaves only a short gap: a save that failed may end a
binding just after the other one checked. The next save binds it again.

`secretBindings` of the platform client (`list`, `page`, `create`, `delete`)
is the resource itself, `/secret-bindings`.

## Features that are off in demos

`createRequireFeature(features)` takes the `demoFeatures` of the service's manifest and returns the function that its
operations call after their permission check and before they call or store anything:

```ts
export const requireFeature = createRequireFeature(DEMO_FEATURES);

const available = await requireFeature(platformOfCaller, "import_files");
if (!available.isOk) return available;
```

It asks `demoMode.get()` (`GET /organization/demo-mode`) on every use, keeps no answer and returns

- nothing for a tenant that is no demo;
- `feature_off_in_demo` (`403`) in a demo;
- `demo_mode_unknown` (`503`), with the `retryAfter` of the platform, when there is no answer within 5 seconds, an error,
  a `404` or an answer it cannot read.

`demoMode.get()` also says when a demo was handed over (`handedOverAt`, never changes) and how many real people have ever got an
account in it (`peopleCount`, never falls), for a service that treats a demo differently after a time or a number of people. Both
are absent when the platform does not know them, for example for a demo older than these members: treat that as unknown,
not as zero.

A name that is not declared does not compile. The whole way from the declaration to the interface:
[Features that are off in demos](../../.docs/demo-features.md).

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
the shape `@fundusstack/server-sdk/http` writes, `retryAfter` the seconds of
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

The same command writes `PLATFORM_EVENT_TYPES`, the types of every event the platform sends to webhooks, e.g. to
suggest them in a form. Products send further types of their own, so it is no complete list of what a subscription may name.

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

`pnpm test` runs the tests in `test/`. They import the package only by its public
paths, as its consumers do. MSW plays the platform.

## `/core`

The foundation every Fundus package and product builds on. Framework-agnostic,
runs in Node and the browser.

- `IResult<TValue, TError>`, `ok(value)`, `err(error)`: how a function reports
  a failure; `{ isOk: true, value }` or `{ isOk: false, error }`
- `attempt(work)`, `attemptSync(work)`: run work that may throw or reject (a library call,
  `JSON.parse`) and return its value or what it threw as an `IResult`
- `ERROR_CODES`, `IErrorCode`, `isErrorCode(value)`: the error code registry,
  every `code` of an API error with its HTTP status and title
- `IError`, `IErrorSource`: an error value (`code`, `detail`, `source`,
  `cause`). The HTTP layer answers it with `ERROR_CODES[code].status` and
  `title`; `cause` is only logged
- `memoize(create)`, `IMemoized`: runs a function without parameters once;
  `reset()` forgets the value in tests
- `FundusError`, `isFundusError`, `IErrorCode`, `IFundusErrorArgs`:
  **deprecated**, the thrown error of code that does not return an `IResult`
  yet
- `createUuidV7(now?)`, `isUuid(text)`: the UUIDv7 id of a resource, and whether a text is written like a UUID
- `loadConfig(schema)`: validates environment config with zod, fails fast
- `createLogger({ service, level?, fields?, sink? })`: structured JSON logging with child loggers (`ILogger`,
  `ICreateLoggerArgs`, `ILogLevel`, `ILogFields`, `ILogEntry`). Every entry is one JSON line on stdout with `time`, `level`,
  `msg`, `service.name` and `service.version` (`service` is the `name` and `version` of the service). A caught error
  goes into the field `error` (`logger.warn("mail failed", { error })`): only its `name`, `code`, stack trace without
  the message and the same of its causes are written, and of every other field that holds an `Error` too. `msg` is a
  string literal; every variable value is a field of its own
- `IEventEnvelope`, `IEventAudience`, `IActor` (`IIdentifiedActor`, `ISystemActor`,
  `IActorDelegate`), `eventEnvelopeSchema`, `actorSchema`: the event every
  service sends and every webhook receives. `data` and `actor` carry ids,
  never names; a pseudonymised person is a `user` whose `id` is a pseudonym
  (`psn_…`). `traceparent` names the span that published the event; it
  travels only between the services of the installation

## `/api`

The JSON:API client core every Fundus SDK builds its resources on:
`@fundusstack/platform-sdk` and the product SDKs (`@fundusstack/gateway-sdk`, …).
Each SDK sends its requests with `openapi-fetch` on the types generated from
its service's OpenAPI document; this package reads the answers. Every
failure is an `IApiError` value in an `IResult` of `@fundusstack/platform-sdk/core`; nothing throws.

| Export                | Purpose                                                                                                                                                                                          |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `createJsonApiClient` | `createJsonApiClient({ service: "gateway" })` → the parts below, every error naming the service                                                                                                  |
| `filterQuery`         | `filter[…]` parameters: lists joined as "any of", `null` as `null`; ambiguous values refused                                                                                                     |
| `listQuery`           | Query of one page: `filter[…]`, `sort`, `page[size]`, `page[after]`                                                                                                                              |
| `jsonApiAccept`       | `accept: application/vnd.api+json` for a JSON:API read                                                                                                                                           |
| `signalOption`        | The `signal` option of an `openapi-fetch` request, none without a signal                                                                                                                         |
| `readRetryAfter`      | `Retry-After` of an answer in seconds as `{ retryAfter }`                                                                                                                                        |
| `moduleFetch`         | Transport of a product module in the browser: `moduleFetch(usePlatform().fetch)`                                                                                                                 |
| `IFetchFunction`, …   | `IJsonApiAnswer`, `IListSelection`, `ISortedListSelection`, `IListOperations`, `IPageCursor`, `IRequestSettings`, `IResourcePage`, `IResourceReading`, `IModuleFetchTransport`, `IJsonApiClient` |

### The client core

```ts
import { z } from "zod";
import {
  createJsonApiClient,
  jsonApiAccept,
  listQuery,
  signalOption,
  type SortedListInput,
} from "@fundusstack/platform-sdk/api";

const { listOperations, readResourcePage, toResource } = createJsonApiClient({
  service: "gateway",
});

const serverSchema: z.ZodType<Server> = z.object({ id: z.string(), name: z.string() });

const operation = "GET /v1/servers";
const servers = {
  ...listOperations<SortedListInput<ServerFilter>, Server>((input, after, signal) =>
    readResourcePage(
      () =>
        api.GET("/v1/servers", {
          params: { query: listQuery(input, after) },
          headers: jsonApiAccept,
          ...signalOption(signal),
        }),
      operation,
      (value) => toResource(value, { operation, type: "servers", schema: serverSchema }),
    ),
  ),
};
```

| Member             | What it does                                                                                                                                                                                                                                   |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `reach`            | Wraps `fetch`: redirects refused; a request it cannot send is answered with an error document (`toErrorResponse`): `unavailable` (`503`), `client_closed_request` (`499`) once aborted, or the code and status of a coded error of the `fetch` |
| `answerOf`         | Awaits an `openapi-fetch` request; a body that is not JSON → `internal` (`502`)                                                                                                                                                                |
| `toError`          | Error answer → `IApiError` (see [Errors](#errors))                                                                                                                                                                                             |
| `readResource`     | One resource, read with `toResource` by its `IResourceReading` (`operation`, `type`, `schema`)                                                                                                                                                 |
| `readDocument`     | `data` of a JSON:API document, read with the SDK's own `toItem`                                                                                                                                                                                |
| `readResourcePage` | One page of a list: each item of `data` read with `toItem`, the `page[after]` cursor of `links.next`                                                                                                                                           |
| `readPages`        | Async iterator over every item, page by page; a repeated cursor → `internal` (`502`)                                                                                                                                                           |
| `listOperations`   | `{ list, page }` of a list on the read of one page                                                                                                                                                                                             |
| `toResource`       | A resource object of the expected `type` as its attributes and `id`, flat, parsed with the zod `schema` of the reading                                                                                                                         |
| `nextCursor`       | The `page[after]` cursor of a `links.next` URL                                                                                                                                                                                                 |
| `malformedAnswer`  | The `internal` (`502`) error of a success answer with an undocumented body                                                                                                                                                                     |

`IResourceReading<TResource>` names the `operation` (for errors), the JSON:API
`type` and the zod `schema` of the resource: its attributes with `id`. The
schema gives the type of the resource, so no type argument is passed.
`toResource` checks the type and the `id`, then parses `{ ...attributes, id }`
with the schema: attributes the schema does not name are dropped (zod's
`z.object` strips them), and a resource that does not match it is `internal`
(`502`) like any malformed answer.

Origins, tenant routing, credentials and id checks stay in each SDK: they
differ per service and per transport.

### Errors

An `IApiError` has the `code` and `detail` of the first error object of a
JSON:API error document and the HTTP `status`; `errors` holds every error
object in the shape `@fundusstack/server-sdk/http` writes, `retryAfter` the seconds of
`Retry-After`, `cause` what caused it (never shown to people). Every reader
(`answerOf`, `readDocument`, `readResource`, `readResourcePage`, `toResource`,
`nextCursor`, `filterQuery`, `listQuery`) returns an `IResult`, and `list`
yields one result per item, a failure as its last. `toErrorResponse(error)`
is the answer a transport gives in place of a request it could not send. An answer without an error document gets its code by status
(`400` `bad_request`, `401` `unauthenticated`, `403` `forbidden`, `404`
`not_found`, `409` `conflict`, `429` `rate_limited`, else `internal`). A
service that cannot be reached or answers with a redirect is `unavailable`
(`503`); a success answer that is not the documented body is `internal`
(`502`).

## `/manifest`

Schema and validation of `<origin>/.well-known/fundus-manifest`, the manifest
every Fundus product serves. The platform's registry validates it with this
package; a product uses the same package to declare its manifest and to check
it in its own build and tests.

| Export                  | Purpose                                                                                                       |
| ----------------------- | ------------------------------------------------------------------------------------------------------------- |
| `manifestSchema`        | zod schema of the manifest; unknown members are rejected, optional members get their defaults                 |
| `validateManifest`      | `IResult` with the manifest and its defaults, or a `FundusError` `invalid_manifest` (422) listing `problems`  |
| `defineManifest`        | Declares a manifest with type checking (unknown members are type errors); returns it unchanged                |
| `satisfiesVersionRange` | Whether a version satisfies `requiredPlatformVersion` (`1.x`, `^1.4`, `^0.3`)                                 |
| `isNormalizedPath`      | Whether a path is absolute and in normalized form; the platform's proxy uses it as well                       |
| `namespaceOf`           | `gateway` → `gateway`, the namespace of SpiceDB definitions                                                   |
| `remoteNameOf`          | `gateway` → `fundus_gateway`, the Module Federation name of the product's remote                              |
| `manifestMaxBytes`      | 256 KiB, the largest manifest the platform reads                                                              |
| `IFundusManifest`       | Type of a validated manifest, every default applied                                                           |
| `IFundusManifestSource` | Type of a manifest as a product writes it                                                                     |
| `ILocalizedText`, …     | Types of the parts: `IManifestPermission`, `IManifestNotification`, `IManifestSecret`, `IManifestDemoFeature` |

### Members

| Member                    | Required | Content                                                                                                                                                                                                                                                                                                            |
| ------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `slug`                    | yes      | The product slug (kebab-case, not `platform`)                                                                                                                                                                                                                                                                      |
| `name`, `description`     | yes, no  | Localized texts: `en` and `de` at least, plain text, up to 200 (`description`: 1000) characters                                                                                                                                                                                                                    |
| `websiteUrl`              | no       | The product's page on the public website, an `https` URL up to 2048 characters; the console links it as "Learn More". Needs a platform that knows this member                                                                                                                                                      |
| `requiredPlatformVersion` | yes      | `<major>.x` (from 1) or `^<major>.<minor>`; `^0.<minor>` is that minor alone                                                                                                                                                                                                                                       |
| `permissions`             | no       | `{ name, title, description, isPeopleOnly? }` besides `<slug>.use`; `name` snake_case, not `use`; `isPeopleOnly` (default `false`): no service account may hold it                                                                                                                                                 |
| `schema`                  | no       | SpiceDB schema fragment, definitions named `<namespace>/…` (the platform checks it)                                                                                                                                                                                                                                |
| `notifications`           | no       | `{ event, title, body, link? }`: the event type `<slug>.<resource>.<event>`, templates with `{field}` of `data`, and the page it is about below `/<slug>` in the console                                                                                                                                           |
| `oauthResources`          | no       | Paths served as OAuth protected resources; a whole `{parameter}` segment makes one resource per value                                                                                                                                                                                                              |
| `secrets`                 | no       | `{ name, description }`: the secrets the service needs from the secret store of the tenant, up to 100; `name` is a valid name of an environment variable, by which the service asks for the value once an admin bound a secret to it                                                                               |
| `demoFeatures`            | no       | `{ name, title }`: the features that are off in demos, up to 100; `name` snake_case. The service refuses them with `createRequireFeature` of `@fundusstack/platform-sdk` and the module asks `useFeature`: [Features that are off in demos](../../.docs/demo-features.md). Needs a platform that knows this member |

No other member is accepted. The members of the earlier format
(`manifestVersion`, `id`, `version`, `eventPrefix`, `module`, `navigation`,
`commands`, `events`, `apiRoutes`, `slots`, a permission's `label`, a
notification's `fields`) are refused like any unknown member.
Navigation, commands and plugins belong to the module configuration of
`@fundusstack/module-sdk`; the events a service publishes and consumes, the
webhooks it receives and its MCP tools are declared in its OpenAPI documents
(`x-fundus-events`, `x-fundus-consumes`, `x-fundus-mcp-tools`), not here.

`validateManifest` also checks the rules across members: names of
permissions, of secrets and of features that are off in demos are unique, a notification's event starts with `<slug>.`, and templates use `{`
and `}` only for `{field}` placeholders.

What needs the installation is checked by the platform: that `slug` is the
configured one, that the platform version satisfies
`requiredPlatformVersion` and that the SpiceDB fragment follows the isolation rules.

```ts
// packages/notes-contracts/src/manifest.ts
import { defineManifest } from "@fundusstack/platform-sdk/manifest";

export const manifest = defineManifest({
  slug: "notes",
  name: { en: "Notes", de: "Notizen" },
  requiredPlatformVersion: "^3.2",
  permissions: [
    {
      name: "manage_notes",
      title: { en: "Manage notes", de: "Notizen verwalten" },
      description: { en: "Create and delete notebooks.", de: "Notizbücher anlegen und löschen." },
    },
  ],
  notifications: [
    {
      event: "notes.notebook.shared",
      title: { en: "A notebook was shared with you", de: "Ein Notizbuch wurde mit dir geteilt" },
      body: { en: "Open it to read along.", de: "Öffne es, um mitzulesen." },
      link: "/notebooks/{notebookId}",
    },
  ],
});

// a test of the product
import { validateManifest } from "@fundusstack/platform-sdk/manifest";

expect(validateManifest(manifest).ok).toBe(true);
```

## `/secrets`

Products and their records hold references to secrets, never values: `secret://<folder>/<NAME>`, such as
`secret://payments/db/DB_PASSWORD`, or `secret://DB_PASSWORD` at the top level. This path holds only the helpers for the
text of a reference, for forms in a browser as well as for services. Encrypting secrets, reading secret sources and
OAuth connections need Node.js and are in `@fundusstack/server-sdk/secrets`; the values behind references come from
`createSecretClient` of the platform client.

- `parseSecretUri(text)`: the `ISecretUri` (`folder`, `name`) of a reference, or `undefined`
- `formatSecretUri(uri)`: the text of a reference
- `isSecretName(name)`, `isSecretPath(path)`: whether a name or folder is allowed

## `/tsconfig`

Shared TypeScript configurations. Extend one of them from a package's `tsconfig.json`:

| Config         | For                                           |
| -------------- | --------------------------------------------- |
| `base.json`    | Strict defaults everything inherits           |
| `library.json` | Framework-agnostic libraries (Node/DOM)       |
| `react.json`   | Web apps and component libraries (React, DOM) |

```json
{ "extends": "@fundusstack/platform-sdk/tsconfig/library.json", "include": ["src"] }
```
