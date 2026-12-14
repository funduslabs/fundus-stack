# @funduslabs/events-server

## 0.2.4

### Patch Changes

- Updated dependencies [f53eebc]
- Updated dependencies [17850f6]
- Updated dependencies [87950ac]
- Updated dependencies [5128b5d]
  - @funduslabs/platform-sdk@0.5.0

## 0.2.3

### Patch Changes

- Updated dependencies [abf8a66]
- Updated dependencies [f92a536]
- Updated dependencies [ac6d715]
- Updated dependencies [29e4a1d]
  - @funduslabs/platform-sdk@0.4.0

## 0.2.2

### Patch Changes

- Updated dependencies [c0b0d2d]
- Updated dependencies [c13e459]
- Updated dependencies [97d2a97]
- Updated dependencies [1c1efb5]
  - @funduslabs/platform-sdk@0.3.0

## 0.2.1

### Patch Changes

- 3538908: The README lists every export of the package, its types included.
- Updated dependencies [d272382]
- Updated dependencies [3538908]
  - @funduslabs/platform-sdk@0.2.1
  - @funduslabs/core@0.1.1

## 0.2.0

### Minor Changes

- 510c25a: `postWebhook` takes `configuredByOperator: true` for endpoints from `fundus.config.yaml` (such as the platform's deliveries to a product's origin), which may resolve to private addresses. Every delivery opens its own connection, so no pooled connection skips the address check. The README shows how a product receives and verifies webhooks, idempotent by `webhook-id`.
- ec4be31: Add the transactional outbox, extracted from service-platform, for products on their own table: `defineOutbox` (`emitEvent`, `enqueueEvent`, `enqueueRelationshipWrite`, `enqueueRelationshipDelete` inside the caller's transaction, one message per event target), `createOutboxDispatcher` (lease and `FOR UPDATE SKIP LOCKED`, the lease confirmed before each delivery and outcomes fenced, exponential backoff, `dead` after `maxAttempts`, retention of processed messages, relationship changes of a tenant in queue order with queuing serialised per tenant, `applyQueuedRelationships` reporting whether the caller's messages were applied) and `outboxTableSql`, the table products copy into their migrations. Delivery targets (credentials checked against the message's tenant): `platformEventTarget` (`POST /events` with the product credential of the event's tenant), `platformRelationshipTarget` (`PATCH`/`DELETE /authz/relationships`, the ZedToken handed to `onZedToken`) and `webhookEventTarget` (Standard Webhooks). `isForbiddenAddress` also refuses the local-use translation prefix `64:ff9b:1::/48` (RFC 8215).

### Patch Changes

- Updated dependencies [4613f4f]
  - @funduslabs/platform-sdk@0.2.0

## 0.1.0

### Minor Changes

- b170d59: Add `@funduslabs/events-server`, extracted from service-platform: `dispatchOutboxMessage`, `startPollingWorker`, `exponentialBackoff` and Standard Webhooks (`createWebhookSecret`, `signWebhook`, `verifyWebhookSignature`, `postWebhook`, `isForbiddenAddress`).

### Patch Changes

- Updated dependencies [e1678dc]
- Updated dependencies [d9f1fe2]
- Updated dependencies [4b209a6]
  - @funduslabs/core@0.1.0
