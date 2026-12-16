---
"@fundusstack/api-client": minor
---

Breaking: every failure is an `ApiError` value (`code`, `detail`, `status`, `errors`, `retryAfter`, `cause`) in an
`IResult` instead of a thrown `FundusError`. `answerOf`, `readDocument`, `readResource`, `readResourcePage`,
`toResource`, `nextCursor`, `filterQuery` and `listQuery` return results; `toError` and `malformedAnswer` return an
`ApiError`; the item readers passed to `readDocument` and `readResourcePage` return results; `readPages` and `list`
yield one result per item, a failure as the last. `reach` answers a request it cannot send with an error document
(`toErrorResponse`, new) instead of rejecting: `unavailable`, `client_closed_request` once aborted, or the code and
status of a coded error of the `fetch`. `createJsonApiClient` no longer throws for a blank service name; it names it
"service".
