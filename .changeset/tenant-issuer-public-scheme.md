---
"@fundusstack/service-platform": patch
---

Every issuer takes the scheme of `platform.publicScheme` instead of the scheme of the request, so the tenant issuers, their metadata and the `iss` of tokens stay `https` behind an Ingress or proxy that ends TLS, and no forwarded header can change them. The operator address and the JWTs of the way out use the same scheme.

`publicScheme` defaults to `https`. Operators who serve their tenants over plain HTTP (a setup on a developer's machine, such as `http://localhost:3000`) set `platform.publicScheme: http` (Helm: `config.platform.publicScheme`); otherwise the issuers are `https://` and sign-in at the http address fails. The Compose setup, the local `fundus.config.yaml` and the chart's evaluation values already set it.
