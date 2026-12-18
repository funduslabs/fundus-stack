---
"@fundusstack/mtls": minor
"@fundusstack/service-platform": patch
"@fundusstack/service-gateway": patch
---

Breaking for `@fundusstack/mtls`: `IMtlsServerOptions` is `IMtlsServerSettings` (07 Code style § 7.6 (1): no `…Options` name). Its properties keep the names of the Node.js TLS options.
