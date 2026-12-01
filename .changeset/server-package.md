---
"@fundusstack/server": minor
---

Add `@fundusstack/server`, the HTTP layer of code-first services on Nitro file routing and h3 (ADR G-0013 §2, §7), extracted from service-platform:

- Nitro middlewares and error handler: `createRequestFieldsMiddleware` (request id, trace context, request logger, client address; `X-Request-Id` and `traceresponse`), `logAccess`, `handOverErrors` and `createErrorHandler` for Nitro's `errorHandler` (JSON:API, OAuth or HTML errors); `readRequestFields` and `createRequestFields` give the request fields of a request.
- Route middleware of an operation: `describeOperation` (`operationId` and `ErrorFormat`), `createIdempotencyRouteMiddleware` (`Idempotency-Key` with an `IdempotencyStore` whose `claim` is atomic, so replicas can share it; `createMemoryIdempotencyStore` for one process) and `createResponseMiddleware` (`406`, writes a handler's `OperationResult` with `ETag`, validates it against its `ResponseDefinition`s when `validateResponses` is on).
- Input readers with zod: `readValidatedPath`, `readValidatedQuery`, `readValidatedHeaders` and `readValidatedRequestBody` (`400`, `404`, `415`, `428`; a `BodyValidationError` for protocol-specific codes).
- `handleLiveness`, `handleReadiness` and `handleVersion` for `/health/live`, `/health/ready` and `/version`.
- The JSON:API helpers (documents, cursors, sort, filters, sparse fieldsets, `ETag`, `If-Match`, validation errors), cookies, bearer tokens, `traceparent`, and `verifyJwtOfIssuer`.
- The application context types `ServerApplication`, `HttpApplication` and `ServerSettings`.
