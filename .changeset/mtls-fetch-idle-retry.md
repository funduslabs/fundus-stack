---
"@fundusstack/mtls": minor
---

`createMtlsFetch` closes a kept-alive connection after `IDLE_CONNECTION_TIMEOUT_MS` (1 s) unused, as the agents do, and sends a request once more on a new connection when its connection breaks before the answer (`ECONNRESET`, closed by the server) and the request can be replayed: an idempotent method or an `Idempotency-Key`, and a body that is not a stream. A call of `service-platform` through the gateway's way out, such as the fetch of a customer service's manifest, no longer fails with "The way out cannot be reached." when the gateway closes the connection at the same moment.
