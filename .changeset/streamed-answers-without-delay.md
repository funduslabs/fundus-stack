---
"@fundusstack/server-sdk": patch
---

`createMtlsServerOptions` of `/mtls` sets `noDelay`, which Node.js leaves off for HTTP/2 servers. A streamed answer over mutual TLS no longer waits about 40 ms for the client to acknowledge its start.
