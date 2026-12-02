# @funduslabs/events-server

Event delivery for Fundus services (ADR G-0011 §8): the transactional outbox
a state change writes its `FundusEvent` and its SpiceDB relationship changes
into, the dispatcher that delivers them (to the platform, to webhook
subscribers, to the authorisation API), background polling loops and
Standard Webhooks. The service owns its outbox table and its data access;
this package owns the statements, the order of the steps and the protocol.

| Export                       | Purpose                                                                                                                                                               |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `defineOutbox`               | The product's outbox: `emitEvent`, `enqueueEvent`, `enqueueRelationshipWrite`, `enqueueRelationshipDelete`                                                            |
| `createOutboxDispatcher`     | `dispatchBatch`, `applyQueuedRelationships`, `purgeProcessed`, `start` (the replica's loop)                                                                           |
| `outboxTableSql`             | The table and indexes the product copies into its migrations                                                                                                          |
| `platformEventTarget`        | Event target: `POST /events` with the product credential of the event's tenant                                                                                        |
| `platformRelationshipTarget` | Relationship target: `PATCH`/`DELETE /authz/relationships`; the ZedToken goes to `onZedToken`                                                                         |
| `webhookEventTarget`         | Event target: a subscriber in `fundus.config.yaml`, as a signed Standard Webhook                                                                                      |
| `dispatchOutboxMessage`      | Works off one claimed message with the service's `process`, `markProcessed`, `markFailed`; never throws                                                               |
| `startPollingWorker`         | A replica's background loop: rounds until idle, then `whenIdle` and a wait; a failed round is logged                                                                  |
| `exponentialBackoff`         | `baseMs` doubled with every further attempt                                                                                                                           |
| `createWebhookSecret`        | `whsec_<base64>` signing secret                                                                                                                                       |
| `signWebhook`                | `webhook-signature` `v1,<base64 HMAC-SHA256>` of `<id>.<timestamp>.<body>`                                                                                            |
| `verifyWebhookSignature`     | The receiving side: id, timestamp within the tolerance and one matching `v1` signature                                                                                |
| `postWebhook`                | Posts a delivery without following redirects, with a timeout, refusing forbidden addresses at connect                                                                 |
| `isForbiddenAddress`         | Private, loopback, link-local and reserved addresses (server-side request forgery), unless allowed                                                                    |
| Types                        | `Outbox`, `OutboxDispatcher`, `OutboxMessage`, `ClaimedMessage`, `EventTarget`, `RelationshipTarget`, `PollingWorker`, `WebhookRequest`, payloads, inputs and results |

## The outbox table

Each product owns its data access (ADR G-0011 §7.4.2), so the table is
**SQL the product copies into its own migrations**, not a shared Drizzle
definition: `outboxTableSql({ table: "mcp_gateway.outbox_message" })`
prints it. A product on Drizzle declares the same columns in its schema so
Drizzle Kit keeps them. The product adds what only it knows: row-level
security (`FORCE`, `tenant_isolation` on `app.tenant_id`, and a policy that
lets the dispatcher's transactions see every tenant's messages), grants and
the schema.

```sql
create table mcp_gateway.outbox_message (
  tenant_id text not null,
  id text not null,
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
import { defineOutbox } from "@funduslabs/events-server";

export const outbox = defineOutbox({
  table: "mcp_gateway.outbox_message",
  source: "fundus-mcp-gateway",
  eventTargets: ["platform", "siem"], // one message per target, retried on its own
});

// In the product's tenant transaction (`SET LOCAL app.tenant_id`):
const transaction = { tenantId, execute: (statement) => tx.unsafe(statement.text, [...statement.values]) };
await outbox.emitEvent(transaction, { type: "mcp_gateway.server_created", actor, data: { serverId } });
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

Every message carries the transaction's `tenantId`; `enqueueEvent` refuses
an event of another tenant. Queue relationship updates as `touch` where you
can: delivery is at least once, and a repeated `create` fails.

## Delivering: the dispatcher

```ts
import {
  createOutboxDispatcher,
  platformEventTarget,
  platformRelationshipTarget,
  webhookEventTarget,
} from "@funduslabs/events-server";
import { createProductCredentials } from "@funduslabs/platform-sdk";

const credentials = createProductCredentials({ platformUrl, productSlug: "mcp-gateway", clientSecret });
const dispatcher = createOutboxDispatcher({
  outbox,
  // Each statement in a transaction of its own that sees every tenant's messages.
  execute: (statement) => asOutboxDispatcher((tx) => tx.unsafe(statement.text, [...statement.values])),
  targets: {
    events: {
      platform: platformEventTarget({ platformUrl, credentials }),
      siem: webhookEventTarget({ url: subscriber.url, secret: subscriber.secret }),
    },
    relationships: platformRelationshipTarget({
      platformUrl,
      credentials,
      onZedToken: ({ tenantId, resource, zedToken }) => storeZedToken(tenantId, resource, zedToken),
    }),
  },
  logger,
});
const worker = dispatcher.start(); // every replica runs one; worker.stop() at shutdown

// After the commit of a state change that queued relationships, so the
// caller's next request is authorised with them:
const { applied } = await dispatcher.applyQueuedRelationships({ tenantId, messageIds: [grantId, revokeId] });
// `applied: false`: a change failed or another replica is still at it; it
// stays in the outbox. Treat it as an error where a revoke must hold at once.
```

- **Claiming:** due messages that no replica holds, `FOR UPDATE SKIP LOCKED`,
  then a lease (`leaseMs`, default one minute); several replicas never work
  on one message at once, and a dead replica's messages return when its
  lease ends. A batch (`batchSize`, default 20) is delivered in queue order
  (`position`). Right before each delivery the replica confirms that its
  claim is still the latest and extends the lease; if the lease ran out, it
  leaves the message to the replica that claimed it again. Outcomes are
  recorded only for the latest claim. Keep `leaseMs` above the longest
  single delivery.
- **Relationship order:** the relationship changes of a tenant are applied
  strictly one after the other, in queue order. A younger one waits while
  an older one is pending, even in backoff, so a retried grant never
  overtakes a later revoke. A change that keeps failing holds back the
  tenant's later changes until it is `dead`. Queuing a relationship change
  takes a transaction lock per tenant, so transactions that queue
  relationship changes of one tenant commit one after the other and the
  queue order is their commit order.
- **Retries:** a failed delivery is due again after `retryMs` (default five
  seconds), doubled with every attempt; after `maxAttempts` (default 10) it
  is `dead` and stays for inspection with its `last_error`.
- **Retention:** `processed` messages are deleted after `retentionMs`
  (default seven days), at most once a minute, busy or idle.
- **Targets:** every event is queued once per name in `eventTargets`. An
  event message without a target (written by an outbox with a single target
  before targets existed) goes to the only target; before adding a second
  target, let such messages drain.
- **Platform events** (ADR G-0012 §5.3): `POST /events` with the product
  credential of the event's tenant; the event id makes a retry idempotent
  (`200`), a `409` (same id, other content) fails until the message is dead.
- **Relationships** (ADR G-0011 §7.4.9–10): updates go to `PATCH
  /authz/relationships` with the message id as `Idempotency-Key`, deletes to
  `DELETE /authz/relationships`; `onZedToken` gets the ZedToken to store
  with the resource. When `onZedToken` throws, the message is retried.
- **Webhooks:** the event as JSON with `webhook-id` (the event id),
  `webhook-timestamp` and `webhook-signature`; any answer but `2xx` is
  retried. Private and loopback addresses are refused unless
  `allowedPrivateAddresses` lists them or the subscriber is marked
  `configuredByOperator: true` (default off, the stricter choice).

`postWebhook` checks addresses only for endpoints a tenant chose. A
subscriber the operator lists in `fundus.config.yaml` (for example the
platform's deliveries to a product's origin) is posted with
`configuredByOperator: true` and may resolve to a private address.

## Receiving webhooks in a product

The platform delivers its events (`user.deleted`, `license.expired`,
`license.data_purge_due`, …) to the subscribers each product lists in
`fundus.config.yaml` (see the service-platform README). A product's receiver
is a plain route on its own origin, reached by the platform directly, not
through the proxy, so it carries no platform JWT: the signature is its only
authentication. A request that reaches the route through the proxy (with a
platform JWT) is not a delivery and fails the signature check like any
other.

```ts
import { verifyWebhookSignature } from "@funduslabs/events-server";
import type { FundusEvent } from "@funduslabs/core";

// `body` is the raw request body, exactly as received: verify before parsing.
if (!verifyWebhookSignature({ secret: config.platformWebhookSecret, headers, body })) {
  return new Response(null, { status: 401 });
}
const event = JSON.parse(body) as FundusEvent;
const webhookId = headers["webhook-id"]; // the event id, the same on every retry
if (await alreadyHandled(event.source, webhookId)) return new Response(null, { status: 204 });
await handle(event); // in one transaction with recording (source, webhookId) as handled, a unique key
return new Response(null, { status: 204 });
```

- **Verify first.** Read the raw body, check the signature, then parse.
  Answer `401` when it does not verify; the platform retries and finally
  sets the delivery aside as `dead`.
- **Idempotent by `webhook-id`.** Delivery is at least once: a failed or
  timed-out attempt is retried with the same `webhook-id`. Record the ids
  you handled with the event's `source` (for example a table with a unique
  `(source, webhook_id)`, kept longer than the platform's retries) and
  answer `2xx` to a repeat without handling it again.
- **Answer quickly** with `2xx`; anything else, a timeout or a redirect
  counts as a failure and is retried with exponential backoff.
- **Scope by `tenantId`.** Every event carries the tenant it belongs to;
  apply it only to that tenant's data.
- **Expect any order.** Deliveries are retried independently, so an older
  event can arrive after a newer one (a retried `license.expired` after
  `license.activated` of a renewal). Before acting on a `license.*` event,
  stopping background work or deleting data, read the current license from
  the platform and act only if it still applies; before a purge, also
  check that `dataRetainedUntil` of the event is that of the current
  expiry.

## Tests

`pnpm test` runs the unit tests; `pnpm test:features` runs the outbox
against PostgreSQL in a container (Docker), as CI does.
