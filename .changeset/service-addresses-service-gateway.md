---
"@fundusstack/service-gateway": minor
---

At the address of a service (`platform.serviceAddresses`) the gateway forwards only the operations that the service's OpenAPI
document declares `public` for `https://{serviceAddress}`, and `OPTIONS` on their paths, without any credential; everything
else is `404`.
