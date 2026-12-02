---
"@funduslabs/events-server": minor
---

`postWebhook` takes `configuredByOperator: true` for endpoints from `fundus.config.yaml` (such as the platform's deliveries to a product's origin), which may resolve to private addresses. Every delivery opens its own connection, so no pooled connection skips the address check. The README shows how a product receives and verifies webhooks, idempotent by `webhook-id`.
