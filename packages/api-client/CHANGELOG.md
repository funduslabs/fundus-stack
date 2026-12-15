# @fundusstack/api-client

## 0.1.1

### Patch Changes

- 1681358: A `code` of an error answer that is not in the error code registry is replaced
  by the code of its HTTP status (`internal` for a `FundusError` of another copy
  of `core`); the sent code stays in `details.errors` or the `cause`.
- Updated dependencies [1681358]
- Updated dependencies [edb8908]
- Updated dependencies [c6b048d]
  - @funduslabs/core@0.2.0

## 0.1.0

### Minor Changes

- 5eac86c: Add `@funduslabs/api-client`, the JSON:API client core of every Fundus SDK (ADR 0018), extracted from `@funduslabs/platform-sdk`: `createJsonApiClient({ service })` with `reach`, `answerOf`, `toError`, `readResource`, `readDocument`, `readResourcePage`, `readPages`, `listOperations`, `toResource`, `nextCursor` and `malformedAnswer`, every error naming the service; `filterQuery`, `listQuery`, `jsonApiAccept`, `signalOption`, `readRetryAfter`, the module transport `moduleFetch`, and the shared types (`FetchFunction`, `JsonApiAnswer`, `ListInput`, `SortedListInput`, `ListOperations`, `PageCursor`, `RequestOptions`, `ResourcePage`, `ResourceReading`, `ModuleFetchTransport`).
