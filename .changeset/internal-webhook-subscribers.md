---
"@fundusstack/service-platform": minor
"@fundusstack/events-server": minor
---

Internal webhook subscribers are configuration of the installation, and one implementation delivers all webhooks.

- New section `platform.internalSubscribers` (`name`, `url`, `eventTypes`, `secret`): any service of the installation, a product or not (the MCP gateway, `service-operator`), receives the events of every tenant by event type alone. `platform.products[].webhooks` is gone and fails the start with a message. The Helm chart has the values `internalSubscribers` (by name, with `secretRef`) instead of `products.<slug>.webhooks`.
- A delivery to an internal subscriber no longer depends on enablement: the platform events `platform.product.*` and the events of products that are not enabled for a tenant reach every subscriber whose types match. Tenant subscriptions still get no events of a product that is not enabled for their tenant.
- One table `webhooks_delivery` is the delivery log of tenant subscriptions and internal subscribers (`subscription_id` or `subscriber`, migration 0024 moves the rows of `webhooks_product_delivery` and drops it), one claim, one record and one worker (`startWebhookDeliveryWorker`). Every claim has a token, so a replica whose lease ran out records nothing, also for tenant subscriptions. The delivery operations of tenants list deliveries to subscriptions only.
- `@fundusstack/events-server` no longer exports `webhookEventTarget` and `WebhookTargetInput`: only the platform delivers webhooks.
