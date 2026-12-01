---
"@funduslabs/server": minor
---

Add `limitIdleTime(stream, { idleTimeoutMs })`: relays a byte stream (a proxied answer, server-sent events) with no limit on its total length, failing with a `TimeoutError` and cancelling the source only when the source stays silent for `idleTimeoutMs` (1 ms up to 2³¹−1 ms, else `RangeError`). It reads with backpressure, cancelling it cancels the source, and the source is unlocked once the relay ends, fails or is cancelled.
