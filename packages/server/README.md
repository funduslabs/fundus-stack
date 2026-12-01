# @fundusstack/server

The HTTP layer of a spec-first Fundus service
([ADR G-0013](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0013-spec-first-services.md) §1 and §2):
the contract generator, the request pipeline and dispatcher, the generic
middlewares, the JSON:API layer, error mapping, health and version, and JWT
verification against the JWKS of an issuer. Nitro stays thin: one catch-all
handler calls the service's pipeline, built from these parts.

## Contract generator (`@fundusstack/server/contract`)

| Export             | Purpose                                                                                                                          |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| `generateContract` | `generateContract({ documentPath, outputDirectory, header })`: zod `schemas/`, `interfaces/` and the route table `operations.ts` |

It covers exactly the OpenAPI 3.1 and JSON Schema subset the documents use
and fails with the location of anything else. A service calls it from
`scripts/generateContract.ts` (`pnpm generate`) and commits the output.

## Pipeline and dispatcher

| Export                                   | Purpose                                                                                                                                  |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `compileRoutes`, `matchRoute`            | The route table prepared for matching (literal before parameter; a trailing `{…Path}` takes the rest)                                    |
| `createRequestContext`                   | Request id, trace context, logger, client address and matched operation on top of the application context                                |
| `runPipeline`                            | Runs middlewares around a terminal step                                                                                                  |
| `createDispatcher`                       | Validates `Accept` (406), path (404), query (400), headers (428, 400), body (415, 400), calls the handler, writes the result with `ETag` |
| `requestIdMiddleware`                    | `X-Request-Id` and `traceresponse` on every response                                                                                     |
| `accessLogMiddleware`                    | One log line per request                                                                                                                 |
| `errorMiddleware`, `createErrorResponse` | JSON:API error documents, OAuth errors (`server.oauthErrors`) or an HTML page, as the document says                                      |
| `systemEndpointsMiddleware`              | `/health/live`, `/health/ready` (the readiness checks) and `/version`                                                                    |
| `routeNotFoundMiddleware`                | `404`, or `405` with `Allow`                                                                                                             |
| `createIdempotencyMiddleware`            | `Idempotency-Key`: replay, `422` reused, `409` in use; scoped by `scopeOf`                                                               |
| `createMemoryIdempotencyStore`           | In-memory `IdempotencyStore` for one instance                                                                                            |

A service's context extends `ServerApplication` (logger, build, routes,
readiness checks, idempotency store, `server` settings) and
`ServerRequestFields`; its own middlewares are `Middleware<TContext>`.
Handler input types come from the route table with
`OperationInputOf<(typeof operations)[id]>`.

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
