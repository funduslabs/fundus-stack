---
"@fundusstack/service-platform": minor
---

With `platform.wayOut.url`, deliveries to tenant webhooks leave through the way out of `service-gateway`, and
subscriptions may name private addresses. The token endpoint issues JWTs for `audience=gateway`, so the product slug
`gateway` is now reserved. Without the setting deliveries go as before.
