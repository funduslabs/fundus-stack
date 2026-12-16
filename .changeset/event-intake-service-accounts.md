---
"@fundusstack/service-platform": minor
"@fundusstack/platform-sdk": minor
"@fundusstack/events-server": minor
"@fundusstack/testing": minor
"@fundusstack/authz": patch
---

**Breaking:** `POST /api/platform/v1/events` takes the events of service accounts, customer services included, and no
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
