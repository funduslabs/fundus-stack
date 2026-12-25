---
"@fundusstack/service-gateway": patch
---

Callers without an account can no longer get around the limits of the gateway. An IPv6 client counts by its /64 network, at
every address. What the gateway refuses at the address of a service (`platform.serviceAddresses`) counts too, in a counter of
its own with the same limit (`perClient`), and is `429` beyond it; it takes nothing from the served requests. A service at such an
address gets only the headers of a fixed list: `Accept`, `Accept-Language`, `Content-Type`, `Origin`,
`Access-Control-Request-Method`, `Access-Control-Request-Headers`, `If-Match`, `If-None-Match` and `Idempotency-Key`, besides
the trace context and the `X-Forwarded-*` of the gateway.
