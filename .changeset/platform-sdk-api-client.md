---
"@funduslabs/platform-sdk": patch
---

Build on `@funduslabs/api-client` for the JSON:API client core instead of an internal copy. No change in behaviour; `moduleFetch` and the shared types (`FetchFunction`, `ListInput`, `SortedListInput`, `ListOperations`, `PageCursor`, `RequestOptions`, `ModuleFetchTransport`) are re-exported from it, and `PlatformPage` is an alias of its `ResourcePage`.
