# @fundusstack/server

The HTTP layer of a Fundus service on Nitro file routing and h3
([ADR G-0013](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0013-code-first-services.md) §2 and §7):
the Nitro middlewares and error handler, the route middleware of an
operation, the input readers and the response writer of route files, the
JSON:API layer, health and version, and JWT verification against the JWKS
of an issuer.

Routing, validation with zod, middleware order and the OpenAPI document
are Nitro and h3 features; this package only adds what every Fundus
service answers the same way (request ids, access log, error formats,
`Idempotency-Key`, JSON:API). Every building block takes the application
context of the event from the service (`applicationOf`).

## Application context

A service creates its application context once at start (in its Nitro
plugin) and extends `ServerApplication`:

| Field              | Purpose                                                                                  |
| ------------------ | ---------------------------------------------------------------------------------------- |
| `logger`           | The service logger; every request gets a child with `requestId` and `traceId`            |
| `build`            | `BuildInfo` reported by `/version`                                                       |
| `readinessChecks`  | `ReadinessCheck`s run by `/health/ready`                                                 |
| `idempotencyStore` | `IdempotencyStore` shared by every replica (`createMemoryIdempotencyStore` for one)      |
| `server`           | `ServerSettings`: `validateResponses`, `trustedProxies`, `oauthErrors` (the OAuth codes) |

`HttpApplication` is the part the middlewares read (logger, idempotency
store, `server`).

## Nitro middlewares and error handler

| Export                          | Kind                    | Purpose                                                                                                                   |
| ------------------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `createRequestFieldsMiddleware` | Nitro middleware, first | Request id, trace context, request logger, client address; `X-Request-Id` and `traceresponse` on the response             |
| `logAccess`                     | Nitro middleware        | One log line per request: method, path, status (also of errors), duration, `operationId`                                  |
| `handOverErrors`                | Nitro middleware        | Hands errors to the `errorHandler` as `HTTPError`s; a `FundusError` is marked handled, so h3 does not print it as a crash |
| `createErrorHandler`            | Nitro `errorHandler`    | Any error in the route's error format (JSON:API by default, OAuth, HTML), with `X-Request-Id`; no route `404`, `405`      |
| `readRequestFields`             | function                | The request fields of an event, for the request context a service passes to its handlers                                  |
| `createRequestFields`           | function                | The request fields of a plain `Request` (used by the middleware and the error handler)                                    |

```ts
// src/middleware/01.requestId.ts
export default defineMiddleware(createRequestFieldsMiddleware({ applicationOf: readApplicationContext }));
// src/middleware/02.accessLog.ts
export default defineMiddleware(logAccess);
// src/middleware/03.errors.ts
export default defineMiddleware(handOverErrors);
// src/errorHandler.ts (nitro.config.ts: errorHandler: "./src/errorHandler.ts")
const handleError = createErrorHandler({ applicationOf: readApplicationContext });
export default defineErrorHandler((error, event) => handleError(error, event as H3Event));
```

A service's own Nitro middlewares and route middleware (tenant,
authentication, rate limits, proxy) are h3 `Middleware`s
(`import type { Middleware } from "nitro/h3"`).

## Route middleware of an operation

| Export                             | Order | Purpose                                                                                                                    |
| ---------------------------------- | ----- | -------------------------------------------------------------------------------------------------------------------------- |
| `describeOperation`                | first | Records the `operationId` of `defineRouteMeta` and the `ErrorFormat` for the access log, the error handler and idempotency |
| `createIdempotencyRouteMiddleware` | later | `Idempotency-Key`: replay, `422` reused, `409` in use; scoped by `scopeOf` and the `operationId`                           |
| `createResponseMiddleware`         | last  | `406` for `Accept`; writes the handler's `OperationResult` (media type, headers, cookies, `ETag`); validates it if on      |

`createResponseMiddleware` comes after `Idempotency-Key`, so the stored
response is the written one. With `server.validateResponses` on (tests), a
result with an undocumented status or a body that does not match its
`ResponseDefinition` is a `500` `invalid_response` that names the problem
in the log.

## Input readers

| Export                     | Purpose                                                                                                                 |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `readValidatedPath`        | h3 `getValidatedRouterParams`, URL-decoded; a parameter that does not match is `404` `not_found`                        |
| `readValidatedQuery`       | Query with JSON:API `400`s (undeclared parameter, one error per issue); a repeated parameter counts with its last value |
| `readValidatedHeaders`     | The documented headers (lower-case keys): `428` for a missing required `If-Match`, `400` with `source.header`           |
| `readValidatedRequestBody` | `415` for another media type, `400` with `source.pointer` (or the route's `validationError`, e.g. OAuth codes)          |

The readers take zod schemas, which coerce strings themselves
(`z.coerce.number()`, `z.stringbool()`). A handler returns an
`OperationResult` (`createResourceResult`, …).

```ts
export default defineHandler({
  middleware: [
    describeOperation({ operationId: "getThing" }),
    createResponseMiddleware({ responses: { "200": thingResponse }, applicationOf: readApplicationContext }),
  ],
  handler: async (event) => {
    const { id } = await readValidatedPath(event, z.object({ id: thingIdSchema }));
    const query = await readValidatedQuery(event, { schema: thingQuerySchema });
    const fieldsets = parseFieldsets(query);
    return createResourceResult({ status: 200, resource: await readThing(id), fieldsets });
  },
});
```

## Health and version

`handleLiveness`, `handleReadiness` (`{ readinessChecks }`) and
`handleVersion` (`{ build }`) answer `/health/live`, `/health/ready` and
`/version` as file routes of the service (`application/health+json`,
`Cache-Control: no-store`).

## JSON:API and HTTP helpers

`createResourceDocument`, `createResourceResult`, `createCollectionDocument`,
`readListPage`, `pageRowsInMemory`, `encodeCursor`, `decodeCursor`,
`parsePageParameters`, `parseSort`, `parseFilters`, `parseInclude`,
`parseFieldsets`, `applySparseFieldsets`, `splitList`, `rejectUndeclared`,
`computeEtag`, `assertIfMatch`, `assertDocumentId`, `createValidationError`,
`jsonApiMediaType`, `createJsonResponse`, `readCookie`, `serializeCookie`,
`readBearerToken`, `formatTraceparent`.

## JWT verification

| Export              | Purpose                                                                                                                      |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `verifyJwtOfIssuer` | Reads `iss`, fetches its authorization server metadata and JWKS, checks signature, issuer, expiry and audience; never throws |

Products use it to verify the platform JWT of a request.
