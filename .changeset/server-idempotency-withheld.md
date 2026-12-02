---
"@funduslabs/server": minor
---

`createIdempotencyRouteMiddleware` takes `replay: "conflict"` for answers that carry credentials or secrets shown once: no response is stored, only that the request was answered, and a retry with the same `Idempotency-Key` is `409` `conflict` (ADR 0014 §6.3). `IdempotencyRecord` gains `withheld`.
