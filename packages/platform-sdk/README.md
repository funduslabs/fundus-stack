# @fundusstack/platform-sdk

The client of the Fundus platform API for products ([ADR G-0012](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0012-platform-api-and-access-model.md) §5, §6, §11):
hand-written and domain-shaped, on types generated with `openapi-typescript`
from the platform's OpenAPI snapshot (`apps/service-platform/openapi/v1.json`),
requests made with `openapi-fetch`. Errors are `FundusError`s.

| Export                                | Purpose                                                                          |
| ------------------------------------- | -------------------------------------------------------------------------------- |
| `createPlatformClient`                | `createPlatformClient({ platformUrl, transport, fetch? })` → `{ authz, events }` |
| `forwardedJwt`                        | Transport on behalf of the caller: the verified JWT of the current request       |
| `createProductCredentials`            | Product credentials for background work; `.forTenant(tenantId)` is the transport |
| `paths`, `components`, `operations`   | The generated OpenAPI types                                                      |
| `Consistency`, `PermissionCheck`, ... | Input and result types of the resources                                          |

## Transports

The transport is chosen when the client is created (G-0012 §11.3).

```ts
import { createPlatformClient, createProductCredentials, forwardedJwt } from "@fundusstack/platform-sdk";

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

`events.publish` takes a `DeliverableEvent`: a `FundusEvent` with object
`data` and an actor type the platform accepts. Every credential used for a
delivery, a retry's included, must belong to the event's tenant, or nothing
is sent; the actor goes without `displayName` (events carry ids, not names).
The platform sets `source` and `tenantId` from the token. Only `201` and
`200` with the event's id count as delivered.

## Errors

A JSON:API error document becomes `FundusError` with the `code` and `detail`
of its first error and the HTTP status; `details.errors` holds every error in
the shape `@fundusstack/server` writes, `details.retryAfter` the seconds of
`Retry-After`. OAuth errors of the token endpoint map `invalid_client` to
`unauthenticated` and `invalid_target` (no license for the tenant) to
`forbidden`, and keep `Retry-After` too. A platform that cannot be reached
or answers with a redirect is `unavailable` (`503`); a success answer that is
not the documented body is `internal` (`502`).

## Types

`src/openapi/v1.ts` is generated, never edited:
`pnpm --filter @fundusstack/platform-sdk openapi:export` regenerates it from
the snapshot, and `pnpm openapi:check` fails when it is out of date.

Planned: the directory, licenses and applications resources and the React
hooks (`@fundusstack/platform-sdk/react`).
