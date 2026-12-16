---
"@fundusstack/platform-sdk": minor
---

Breaking: every method of the client returns a `Promise` of an `IResult` whose error is an `ApiError` (re-exported
from `@fundusstack/api-client`, with `ApiErrorObject`) instead of rejecting with a `FundusError`, and `list`
iterations yield one result per item. `PlatformTransport.credential()` returns an `IResult`; a malformed JWT given to
`forwardedJwt` or `exchange`, and a client in the browser with a platform URL of another origin, fail on the first
call instead of when created. An OAuth error of the token endpoint is kept in `errors` instead of `details.error`. The
hooks of `@fundusstack/platform-sdk/react` keep throwing a `FundusError` in their queries, and the new `valueOrThrow`
does the same in a host's or module's own `queryFn` and `mutationFn`.
