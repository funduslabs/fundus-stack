---
"@fundusstack/server": minor
"@fundusstack/module-sdk": minor
"@fundusstack/service-platform": minor
"@fundusstack/service-gateway": minor
"@fundusstack/testing": patch
---

The trace id is the only correlation id (policy § 10.7 (5)). Breaking: no service of the stack reads or returns `X-Request-Id` anymore, and no log entry carries `requestId`.

- `@fundusstack/server`: `RequestFields.requestId` is removed; the request logger carries `traceId` and `spanId`. `createRequestFieldsMiddleware` and `createErrorHandler` return only `traceresponse`. Quote its trace id instead of the request id.
- `@fundusstack/module-sdk`: `createPlatformFetch` sends only `traceparent`; its option `requestId` is removed.
- `service-gateway` and `service-platform` neither set `x-request-id` on a forwarded request nor hold it back on the way out; a client's `X-Request-Id` passes like any other header.
- `@fundusstack/testing`: `proxyToProduct` no longer sends `x-request-id`.
