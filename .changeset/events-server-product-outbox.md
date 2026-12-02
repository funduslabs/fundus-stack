---
"@funduslabs/events-server": minor
---

Add the transactional outbox, extracted from service-platform, for products on their own table: `defineOutbox` (`emitEvent`, `enqueueEvent`, `enqueueRelationshipWrite`, `enqueueRelationshipDelete` inside the caller's transaction, one message per event target), `createOutboxDispatcher` (lease and `FOR UPDATE SKIP LOCKED`, exponential backoff, `dead` after `maxAttempts`, retention of processed messages, `applyQueuedRelationships`) and `outboxTableSql`, the table products copy into their migrations. Delivery targets: `platformEventTarget` (`POST /events` with the product credential of the event's tenant), `platformRelationshipTarget` (`PATCH`/`DELETE /authz/relationships`, the ZedToken handed to `onZedToken`) and `webhookEventTarget` (Standard Webhooks).
