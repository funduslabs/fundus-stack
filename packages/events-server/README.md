# @fundusstack/events-server

Event delivery for Fundus services: the transactional outbox
a state change writes its `IEventEnvelope` and its SpiceDB relationship changes
into, the dispatcher that delivers them (to the platform and to the
authorisation API), background polling loops and
Standard Webhooks. The service owns its outbox table and its data access;
this package owns the statements, the order of the steps and the protocol.

| Export                       | Purpose                                                                                                                                                                                                                         |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `defineOutbox`               | The product's outbox (an `IResult`, `invalid_config` for a bad table or targets): `emitEvent`, `enqueueEvent`, `enqueueRelationshipWrite`, `enqueueRelationshipDelete`, `lockQueuedRelationships`, `reserveQueuedRelationships` |
| `createOutboxDispatcher`     | An `IResult` (`invalid_config` without a target of the outbox): `dispatchBatch`, `applyQueuedRelationships`, `purgeProcessed`, `start` (the replica's loop)                                                                     |
| `outboxTableSql`             | The table and indexes the product copies into its migrations, as an `IResult`                                                                                                                                                   |
| `platformEventTarget`        | Event target: `POST /events` with the product credential of the event's tenant, keyed by message                                                                                                                                |
| `platformRelationshipTarget` | Relationship target: `POST /authz/relationship-updates`, `DELETE /authz/relationships`; the ZedToken goes to `onZedToken`                                                                                                       |
| `dispatchOutboxMessage`      | Works off one claimed message with the service's `process` (an `IResult`), `markProcessed`, `markFailed`; never throws                                                                                                          |
| `startPollingWorker`         | A replica's background loop: rounds until idle, then `whenIdle` and a wait; a failed round is logged under `name`                                                                                                               |
| `exponentialBackoff`         | `baseMs` doubled with every further attempt                                                                                                                                                                                     |
| `createWebhookSecret`        | `whsec_<base64>` signing secret                                                                                                                                                                                                 |
| `signWebhook`                | `webhook-signature` `v1,<base64 HMAC-SHA256>` of `<id>.<timestamp>.<body>`                                                                                                                                                      |
| `verifyWebhookSignature`     | The receiving side: id, timestamp within the tolerance and one matching `v1` signature                                                                                                                                          |
| `postWebhook`                | Posts a delivery to a subscriber the operator configured, without following redirects, with a timeout; the status, or the error, as an `IResult`. Tenants' endpoints go through the way out                                     |
| `isForbiddenAddress`         | Private, loopback, link-local and reserved addresses (server-side request forgery), unless allowed                                                                                                                              |
| Types                        | `IOutbox`, `IOutboxDispatcher`, `IOutboxMessage`, `IClaimedMessage`, `IEventTarget`, `IRelationshipTarget`, `IPollingWorker`, `IWebhookRequest`, payloads, inputs and results                                                   |

Event and relationship targets return a `Promise` of an `IResult`: a failed result, or a rejection of the service's own
code, makes the dispatcher retry the message with backoff. `enqueueEvent` fails with `invalid_request` for an event of
another tenant than the transaction.

## The outbox table

Each product owns its data access, so the table is
**SQL the product copies into its own migrations**, not a shared Drizzle
definition: `outboxTableSql({ table: "mcp_gateway.outbox_message" })`
prints it. A product on Drizzle declares the same columns in its schema so
Drizzle Kit keeps them. The product adds what only it knows: row-level
security (`FORCE`, `tenant_isolation` with
`tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid`, and a policy that
lets the dispatcher's transactions see every tenant's messages), grants and
the schema.

```sql
create table mcp_gateway.outbox_message (
  tenant_id uuid not null,
  id uuid not null,
  payload jsonb not null,
  status text not null default 'pending' check (status in ('pending', 'processed', 'dead')),
  attempts integer not null default 0,
  available_at timestamptz not null default now(),
  locked_until timestamptz,
  last_error text,
  created_at timestamptz not null default now(),
  processed_at timestamptz,
  position bigint generated always as identity,
  primary key (tenant_id, id)
);
create index outbox_message_pending on mcp_gateway.outbox_message (available_at) where status = 'pending';
create index outbox_message_pending_position on mcp_gateway.outbox_message (tenant_id, position) where status = 'pending';
create index outbox_message_processed on mcp_gateway.outbox_message (processed_at) where status = 'processed';
```

The package never connects to the database itself: it hands statements
(`{ text, values }` with `$1` placeholders) to an `execute` function of the
product, which runs them with its own driver (`pg`, `postgres` `unsafe`,
Drizzle `sql`).

## Writing: inside the state change's transaction

```ts
import { defineOutbox } from "@fundusstack/events-server";

export const outbox = defineOutbox({
  table: "mcp_gateway.outbox_message",
  eventTargets: ["platform"], // one message per target, retried on its own
});

// In the product's tenant transaction (`SET LOCAL app.tenant_id`):
const transaction = { tenantId, execute: (statement) => tx.unsafe(statement.text, [...statement.values]) };
await outbox.emitEvent(transaction, { type: "mcp-gateway.server.created", actor, data: { serverId } });
const server = `mcp_gateway/server:${serverId}`;
await outbox.enqueueRelationshipWrite(transaction, {
  updates: [
    // A new resource joins the tenant in the same batch (G-0011 §7.4.6).
    {
      operation: "touch",
      relationship: { resource: server, relation: "tenant", subject: `tenant:${tenantId}` },
    },
    {
      operation: "touch",
      relationship: {
        resource: server,
        relation: "owner",
        subject: `user:${actor.id}`,
      },
    },
  ],
  resource: serverId, // handed back with the ZedToken
});
```

`enqueueRelationshipWrite` and `enqueueRelationshipDelete` return the
message id; pass the ids to `applyQueuedRelationships` to learn whether
exactly those changes were applied.

Give the transaction the `traceparent` of the request span
(`traceparent: formatTraceparent(fields.trace)` of `@fundusstack/server`):
every event `emitEvent` creates then carries it, so whoever handles the
event continues the trace (policy § 10.7 (3)). The platform removes it
before an event leaves the installation.

Every message carries the transaction's `tenantId`; `enqueueEvent` refuses
an event of another tenant. Queue relationship updates as `touch` where you
can: delivery is at least once, and a repeated `create` fails.

## Delivering: the dispatcher

```ts
import {
  createOutboxDispatcher,
  platformEventTarget,
  platformRelationshipTarget,
} from "@fundusstack/events-server";
import { createServiceCredentials } from "@fundusstack/platform-sdk";

const credentials = createServiceCredentials({
  platformUrl,
  serviceSlug: "mcp-gateway",
  authentication: { clientSecret },
});
const dispatcher = createOutboxDispatcher({
  outbox,
  // Each statement in a transaction of its own that sees every tenant's messages.
  execute: (statement) => asOutboxDispatcher((tx) => tx.unsafe(statement.text, [...statement.values])),
  targets: {
    events: {
      platform: platformEventTarget({ platformUrl, credentials }),
    },
    relationships: platformRelationshipTarget({
      platformUrl,
      credentials,
      onZedToken: ({ tenantId, resource, zedToken }) => storeZedToken(tenantId, resource, zedToken),
    }),
  },
  logger,
  telemetry, // `createTelemetry` of `@fundusstack/server`: a span per round and per message
});
const worker = dispatcher.start(); // every replica runs one; worker.stop() at shutdown

// After the commit of a state change that queued relationships, so the
// caller's next request is authorised with them:
const { applied } = await dispatcher.applyQueuedRelationships({ tenantId, messageIds: [grantId, revokeId] });
// `applied: false`: a change failed or another replica is still at it; it
// stays in the outbox. Treat it as an error where a revoke must hold at once.
```

- **Demos:** where the demos of the installation have a domain of their own, both platform targets need
  `demoPlatformUrl` next to `platformUrl`, or the messages of a demo fail
  ([platform-sdk](../platform-sdk/README.md#an-installation-with-a-domain-for-demos)).
- **Claiming:** due messages that no replica holds, `FOR UPDATE SKIP LOCKED`,
  then a lease (`leaseMs`, default one minute); several replicas never work
  on one message at once, and a dead replica's messages return when its
  lease ends. A batch (`batchSize`, default 20) is delivered in queue order
  (`position`). Right before each delivery the replica confirms that its
  claim is still the latest and extends the lease; if the lease ran out, it
  leaves the message to the replica that claimed it again. Outcomes are
  recorded only for the latest claim. Keep `leaseMs` above the longest
  single delivery.
- **Reserving:** a batch can claim relationship changes the moment they are
  committed and then work on older messages first, longer than
  `applyQueuedRelationships` waits. A transaction whose caller applies its
  changes right after the commit calls `reserveQueuedRelationships` last:
  the tenant's changes that no replica holds are then left out of every
  batch for `reservationMs` (an input of `defineOutbox`, default one
  minute), while `applyQueuedRelationships` still claims them. A reserved
  message keeps `attempts` at 0. The reservation is a lease, so it never
  strands a change: what the caller does not apply, because it crashed or
  timed out, goes to the dispatcher once the lease ends.
- **Relationship order:** the relationship changes of a tenant are applied
  strictly one after the other, in queue order. A younger one waits while
  an older one is pending, even in backoff, so a retried grant never
  overtakes a later revoke. A change that keeps failing holds back the
  tenant's later changes until it is `dead`. Queuing a relationship change
  takes a transaction lock per tenant, so transactions that queue
  relationship changes of one tenant commit one after the other and the
  queue order is their commit order. A transaction that derives changes from
  rows calls `lockQueuedRelationships` before it reads them, so a change
  committed or queued meanwhile is never undone by an older row.
- **Target not ready:** while `isRelationshipTargetReady` returns `false`
  (the service has not written its SpiceDB schema yet), relationship changes
  stay queued without using up an attempt and `applyQueuedRelationships`
  answers `isApplied: false`; events are delivered.
- **Retries:** a failed delivery is due again after `retryMs` (default five
  seconds), doubled with every attempt; after `maxAttempts` (default 10) it
  is `dead` and stays for inspection with its `last_error`.
- **Spans:** with `telemetry`, every round and every message runs in a
  span of its own (policy § 10.7 (4)). An event's span (`outbox.event`)
  continues the event's `traceparent` and links to it; a relationship
  message's continues the round. A target gets the span as
  `delivery.trace`; `platformEventTarget` sends it as `traceparent` with
  the event's own in the body. `startPollingWorker` takes `telemetry` as
  well and gives `runRound` and `whenIdle` the trace context of their span.
- **Retention:** `processed` messages are deleted after `retentionMs`
  (default seven days), at most once a minute, busy or idle.
- **Targets:** every event is queued once per name in `eventTargets`. An
  event message without a target (written by an outbox with a single target
  before targets existed) goes to the only target; before adding a second
  target, let such messages drain.
- **Platform events**: `POST /events` with the product
  credential of the event's tenant; the outbox message id is the
  `Idempotency-Key`, so a retry is idempotent (`200`), and a `409` (same key,
  other content) fails until the message is dead. The platform assigns the id
  of the event it forwards.
- **Relationships**: updates go to `POST
  /authz/relationship-updates` with the message id as `Idempotency-Key`, deletes to
  `DELETE /authz/relationships`; `onZedToken` gets the ZedToken to store
  with the resource. When `onZedToken` throws, the message is retried.

Only the platform delivers webhooks (Webhooks and realtime, Delivery (2)): a
service has no event target of its own for webhooks. A service that reacts to
events of others is an internal subscriber in the configuration of the
installation (`platform.internalSubscribers`).

`postWebhook` posts only to a subscriber the operator lists in
`fundus.config.yaml` (the platform's deliveries to an internal subscriber)
and checks no address. An endpoint a tenant entered leaves through the way
out of `service-gateway` instead (policy § 9.5 (6), `createWayOutFetch` of
`@fundusstack/server`), which refuses the networks of the installation on
the address it connects to.

## Receiving webhooks in a product

The platform delivers its events (`platform.user.deleted`, `platform.product.enabled`, …) to the internal subscribers listed in
`platform.internalSubscribers` of `fundus.config.yaml` (see the service-platform README). A receiver
is a plain route on its own origin, reached by the platform directly, not
through the proxy, so it carries no platform JWT: the signature is its only
authentication. A request that reaches the route through the proxy (with a
platform JWT) is not a delivery and fails the signature check like any
other.

```ts
import { verifyWebhookSignature } from "@fundusstack/events-server";
import type { IEventEnvelope } from "@fundusstack/platform-sdk/core";

// `body` is the raw request body, exactly as received: verify before parsing.
if (!verifyWebhookSignature({ secret: config.platformWebhookSecret, headers, body })) {
  return new Response(null, { status: 401 });
}
const event = JSON.parse(body) as IEventEnvelope;
const webhookId = headers["webhook-id"]; // the event id, the same on every retry
if (await alreadyHandled(webhookId)) return new Response(null, { status: 204 });
await handle(event); // in one transaction with recording webhookId as handled, a unique key
return new Response(null, { status: 204 });
```

- **Verify first.** Read the raw body, check the signature, then parse.
  Answer `401` when it does not verify; the platform retries and finally
  sets the delivery aside as `dead`.
- **Idempotent by `webhook-id`.** Delivery is at least once: a failed or
  timed-out attempt is retried with the same `webhook-id`. Record the ids
  you handled (for example a table with a unique
  `webhook_id`, kept longer than the platform's retries) and
  answer `2xx` to a repeat without handling it again.
- **Answer quickly** with `2xx`; anything else, a timeout or a redirect
  counts as a failure and is retried with exponential backoff.
- **Continue the trace.** The delivery's `traceparent` header is the
  span of the platform's attempt, so the request span of the route is
  already in the event's trace; the body's `traceparent` names the span
  that published the event. Handle it later with `runInSpan` of
  `@fundusstack/server` and `traceparent: event.traceparent`.
- **Scope by `tenantId`.** Every event carries the tenant it belongs to;
  apply it only to that tenant's data.
- **Expect any order.** Deliveries are retried independently, so an older
  event can arrive after a newer one. Before acting on an event that
  changes what a tenant may do, read the current state from the platform and
  act only if it still applies.

## Tests

The tests are in `test/` and import the package only by its name
`@fundusstack/events-server`, as its consumers do.

`pnpm test` runs the unit tests, with MSW for the webhook endpoints and the platform; `pnpm test:features` runs the outbox
against PostgreSQL in a container (Docker), as CI does.
