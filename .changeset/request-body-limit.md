---
"@fundusstack/server": minor
"@fundusstack/service-platform": patch
---

Limits the size of request bodies: an operation reads at most 1 MiB and answers a larger body with `413` `request_too_large`.
`describeOperation` takes `maxBodyBytes` for an operation that needs another limit, which also holds for requests with an
`Idempotency-Key`. `readRequestText` reads a body within that limit for a service's own middlewares.
