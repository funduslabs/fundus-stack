# @fundusstack/events-server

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
