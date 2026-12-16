---
"@fundusstack/server": minor
---

`RequestFields.url` takes its scheme from `X-Forwarded-Proto` (`http` or `https`) when the socket is a trusted proxy
(`server.trustedProxies`), as the client address takes `X-Forwarded-For`: a proxy that ends the client's TLS, or that
speaks TLS of its own to the service, knows the scheme the client used. The header of any other peer is ignored.
