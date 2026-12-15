---
"@fundusstack/service-gateway": minor
"@fundusstack/service-platform": minor
---

Add `service-gateway`, the single entry point of an installation, and move the proxy to the products out of `service-platform`. The gateway forwards `/api/<slug>/…` of a product, `/api/platform/…`, `/.well-known/…` and everything else, streamed in both directions, with the image `fundus-gateway`, `/health/live`, `/health/ready` and `/version`. For a call to a product it asks `service-platform` for an admission (tenant, credential, enabled product, rate limits, product JWT) with the header `X-Fundus-Admission: 1`; `service-platform` no longer forwards anything and checks neither `<slug>.use` nor the permission of a route rule: the product does. The `compose` setup puts the gateway between the proxy and the platform replicas.
