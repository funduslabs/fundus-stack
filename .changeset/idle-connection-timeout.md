---
"@fundusstack/mtls": minor
---

Kept-alive connections are closed after `IDLE_CONNECTION_TIMEOUT_MS` (1 s) unused. Node.js agents ignore the `Keep-Alive: timeout` a server announces, so a connection stayed open until the server closed it, and a request the gateway sent on it just then failed with `502` (`ECONNRESET`). `createMtlsAgent` and `createClientAgent` set the limit, and `IDLE_CONNECTION_TIMEOUT_MS` is exported.
