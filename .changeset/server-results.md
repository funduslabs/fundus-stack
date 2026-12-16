---
"@fundusstack/server": minor
---

Breaking: every function that can fail returns an `IResult` instead of throwing (07 Code style § 7.10). Its error is
the new `RequestError` (`code` of the registry, `detail`, `source`, `errors`, `headers`, `log`, `cause`);
`toHttpError(error)` turns it into the `HTTPError` that a file route or a Nitro middleware of the service throws.

- `readValidatedQuery`, `readValidatedPath`, `readValidatedHeaders`, `readValidatedRequestBody`, `readListPage`,
  `parseSort`, `parseInclude`, `decodeCursor`, `readRequestFields` and `readPlatformCaller` return an `IResult`.
- `assertDocumentId` and `assertIfMatch` are `checkDocumentId` and `checkIfMatch` and return an `IResult`.
- `createProductAuthenticationMiddleware` is `authenticateProductRequest(event, input)`,
  `createIdempotencyRouteMiddleware` is `runIdempotentRequest(event, next, input)` and `createResponseMiddleware` is
  `respondToOperation(event, next, input)`; each returns an `IResult`, which the route's own middleware throws with
  `toHttpError`. Their input types are `ProductAuthenticationInput`, `IdempotentRequestInput` and
  `OperationResponseInput`.
- `handOverErrors` is `createErrorMiddleware({ applicationOf })`: it answers every error of the routes with the
  response of `createErrorHandler`, so `logAccess` and the request metrics, which come before it, no longer catch.
- `BodyValidationError` returns a `RequestError`. `IdempotencyStore.claim` returns an `IResult`.
- `createValkeyIdempotencyStore`, `createAddressGuard` and `createProtectedAddressGuard` return an `IResult` with
  `invalid_config` for an invalid input; `AddressGuard.assertHostAllowed` is `checkHostAllowed`, and
  `ProtectedAddressGuard.current` returns an `IResult`.
- `limitIdleTime` clamps `idleTimeoutMs` to 1 to 2³¹ − 1 instead of throwing a `RangeError`.

The error handler still answers a thrown `Error` with a registry code, `status` and `details`, the deprecated
`FundusError` of `core`, until every service returns `IResult`.
