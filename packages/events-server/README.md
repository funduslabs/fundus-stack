# @funduslabs/events-server

Event delivery for Fundus services (ADR G-0011 §8): the outbox dispatch step,
background polling loops and Standard Webhooks. The service owns its outbox
and delivery tables; this package owns the order of the steps and the
protocol.

| Export                   | Purpose                                                                                                 |
| ------------------------ | ------------------------------------------------------------------------------------------------------- |
| `dispatchOutboxMessage`  | Works off one claimed message with the service's `process`, `markProcessed`, `markFailed`; never throws |
| `startPollingWorker`     | A replica's background loop: rounds until idle, then `whenIdle` and a wait; a failed round is logged    |
| `exponentialBackoff`     | `baseMs` doubled with every further attempt                                                             |
| `createWebhookSecret`    | `whsec_<base64>` signing secret                                                                         |
| `signWebhook`            | `webhook-signature` `v1,<base64 HMAC-SHA256>` of `<id>.<timestamp>.<body>`                              |
| `verifyWebhookSignature` | The receiving side: id, timestamp within the tolerance and one matching `v1` signature                  |
| `postWebhook`            | Posts a delivery without following redirects, with a timeout, refusing forbidden addresses at connect   |
| `isForbiddenAddress`     | Private, loopback, link-local and reserved addresses (server-side request forgery), unless allowed      |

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
