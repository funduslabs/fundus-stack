# @funduslabs/api-client

## 0.1.0

### Minor Changes

- 5eac86c: Add `@funduslabs/api-client`, the JSON:API client core of every Fundus SDK (ADR 0018), extracted from `@funduslabs/platform-sdk`: `createJsonApiClient({ service })` with `reach`, `answerOf`, `toError`, `readResource`, `readDocument`, `readResourcePage`, `readPages`, `listOperations`, `toResource`, `nextCursor` and `malformedAnswer`, every error naming the service; `filterQuery`, `listQuery`, `jsonApiAccept`, `signalOption`, `readRetryAfter`, the module transport `moduleFetch`, and the shared types (`FetchFunction`, `JsonApiAnswer`, `ListInput`, `SortedListInput`, `ListOperations`, `PageCursor`, `RequestOptions`, `ResourcePage`, `ResourceReading`, `ModuleFetchTransport`).
