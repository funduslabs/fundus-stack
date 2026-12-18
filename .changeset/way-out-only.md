---
"@fundusstack/service-platform": minor
"@fundusstack/service-gateway": minor
---

Breaking: the way out of the gateway is required (policy § 9.5 (6), FUN-191). An installation without it no longer starts: `service-gateway` needs `gateway.wayOut` and `service-platform` needs `platform.wayOut.url`. The Helm charts and Compose already configure both; a hand-written `fundus.config.yaml` must add them.

- `service-platform` connects to no URL a tenant entered. Webhook deliveries to tenant subscriptions always leave through the way out; only internal subscribers, which the operator configured, are posted directly. A subscription refuses only loopback, link-local and metadata IP addresses; a private address is the gateway's to allow or block (`gateway.wayOut.blockPrivateNetworks`).
- The `jwks_uri` of a client is fetched through the way out too. Anyone may register a client, so the way out refuses all private networks for it unless the new `platform.oauth.jwksUri.allowPrivateNetworks` is `true`; registration refuses such IP literals the same way.
- `platform.webhooks.allowedPrivateAddresses` and `platform.oauth.jwksUri.allowedPrivateAddresses` are gone; a configuration that still sets them stops the start with a message.
- The way out takes `x-fundus-private-networks: refuse`, which refuses all private networks for that call and presents no client certificate of the tenant.
