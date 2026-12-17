---
"@fundusstack/service-platform": patch
---

Every issuer takes the scheme of `platform.publicScheme` (`https` by default) instead of the scheme of the request, so the tenant issuers, their metadata and the `iss` of tokens stay `https` behind an Ingress or proxy that ends TLS, without trusting a forwarded header. The operator address and the JWTs of the way out follow the same scheme.
