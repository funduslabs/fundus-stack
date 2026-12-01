---
"@funduslabs/server": minor
---

Add `limitIdleTime(stream, { idleTimeoutMs })`: relays a byte stream (a proxied answer, server-sent events) with no limit on its total length, failing with a `TimeoutError` and cancelling the source only when the source stays silent for `idleTimeoutMs`. It reads with backpressure, and cancelling it cancels the source.
