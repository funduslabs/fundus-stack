---
"@fundusstack/service-gateway": patch
---

The gateway closes a kept-alive connection to a service after 1 s unused, so a request it sends is no longer refused with `502` (`ECONNRESET`) when the service closes the connection at the same moment. Over `gateway.tls` this comes from `@fundusstack/mtls`; without it the gateway now uses agents of its own with the same limit instead of the global agents of Node.js.
