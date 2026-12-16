---
"@fundusstack/service-gateway": minor
---

With `gateway.tls` the gateway reaches the platform and the products over mutual TLS only: it presents its certificate of
the internal authority, accepts only a server certificate of that authority, refuses every `http:` address with `502`
and needs an `https:` `platformUrl`. It reads renewed certificates without a restart. The certificate of an `https:`
service is now checked against the service's host name, not the `Host` of the client.
