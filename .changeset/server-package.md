---
"@fundusstack/server": minor
---

Add `@fundusstack/server`, the HTTP layer of spec-first services extracted from service-platform: the contract generator (`@fundusstack/server/contract`), `createRequestContext`, `runPipeline`, `createDispatcher`, the generic middlewares (request id, access log, errors, health and version, route not found, `Idempotency-Key` with an `IdempotencyStore` whose `claim` is atomic, so replicas can share it), the JSON:API helpers, error mapping and `verifyJwtOfIssuer`.
