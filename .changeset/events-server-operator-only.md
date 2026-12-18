---
"@fundusstack/events-server": minor
---

Breaking: `postWebhook` posts only to subscribers the operator configured and checks no address; `WebhookRequest` loses `allowedPrivateAddresses` and `configuredByOperator`. An endpoint a tenant entered must leave through the way out of `service-gateway` (`createWayOutFetch` of `@fundusstack/server`, policy § 9.5 (6)).
