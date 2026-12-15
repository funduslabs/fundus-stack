# @fundusstack/api-client

The JSON:API client core every Fundus SDK builds its resources on:
`@fundusstack/platform-sdk` and the product SDKs (`@fundusstack/mcp-gateway-sdk`, …).
Each SDK sends its requests with `openapi-fetch` on the types generated from
its service's OpenAPI document; this package reads the answers. Errors are
`FundusError`s.

| Export                | Purpose                                                                                                                                                                       |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `createJsonApiClient` | `createJsonApiClient({ service: "gateway" })` → the parts below, every error naming the service                                                                               |
| `filterQuery`         | `filter[…]` parameters: lists joined as "any of", `null` as `null`; ambiguous values refused                                                                                  |
| `listQuery`           | Query of one page: `filter[…]`, `sort`, `page[size]`, `page[after]`                                                                                                           |
| `jsonApiAccept`       | `accept: application/vnd.api+json` for a JSON:API read                                                                                                                        |
| `signalOption`        | The `signal` option of an `openapi-fetch` request, none without a signal                                                                                                      |
| `readRetryAfter`      | `Retry-After` of an answer in seconds as `{ retryAfter }`                                                                                                                     |
| `moduleFetch`         | Transport of a product module in the browser: `moduleFetch(usePlatform().fetch)`                                                                                              |
| `FetchFunction`, …    | `JsonApiAnswer`, `ListInput`, `SortedListInput`, `ListOperations`, `PageCursor`, `RequestOptions`, `ResourcePage`, `ResourceReading`, `ModuleFetchTransport`, `JsonApiClient` |

## The client core

```ts
import {
  createJsonApiClient,
  jsonApiAccept,
  listQuery,
  signalOption,
  type SortedListInput,
} from "@fundusstack/api-client";

const { listOperations, readResourcePage, toResource } = createJsonApiClient({
  service: "gateway",
});

const operation = "GET /v1/servers";
const servers = {
  ...listOperations<SortedListInput<ServerFilter>, Server>((input, after, signal) =>
    readResourcePage(
      () =>
        api.GET("/v1/servers", {
          params: { query: listQuery(input, after) },
          headers: jsonApiAccept,
          ...signalOption(signal),
        }),
      operation,
      (value) => toResource<Server>(value, { operation, type: "servers" }),
    ),
  ),
};
```

| Member             | What it does                                                                                                                                             |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `reach`            | Wraps `fetch`: redirects refused, unreachable → `unavailable` (`503`), a `FundusError` of the `fetch` (also of another copy of `@fundusstack/core`) kept |
| `answerOf`         | Awaits an `openapi-fetch` request; a body that is not JSON → `internal` (`502`)                                                                          |
| `toError`          | Error answer → `FundusError` (see [Errors](#errors))                                                                                                     |
| `readResource`     | One resource, checked by `ResourceReading` (`operation`, `type`), as its attributes and `id`, flat                                                       |
| `readDocument`     | `data` of a JSON:API document, read with the SDK's own `toItem`                                                                                          |
| `readResourcePage` | One page of a list: each item of `data` read with `toItem`, the `page[after]` cursor of `links.next`                                                     |
| `readPages`        | Async iterator over every item, page by page; a repeated cursor → `internal` (`502`)                                                                     |
| `listOperations`   | `{ list, page }` of a list on the read of one page                                                                                                       |
| `toResource`       | A resource object of the expected `type` as its attributes and `id`                                                                                      |
| `nextCursor`       | The `page[after]` cursor of a `links.next` URL                                                                                                           |
| `malformedAnswer`  | The `internal` (`502`) error of a success answer with an undocumented body                                                                               |

Origins, tenant routing, credentials and id checks stay in each SDK: they
differ per service and per transport.

## Errors

A JSON:API error document becomes `FundusError` with the `code` and `detail`
of its first error and the HTTP status; `details.errors` holds every error in
the shape `@fundusstack/server` writes, `details.retryAfter` the seconds of
`Retry-After`. An answer without an error document gets its code by status
(`400` `bad_request`, `401` `unauthenticated`, `403` `forbidden`, `404`
`not_found`, `409` `conflict`, `429` `rate_limited`, else `internal`). A
service that cannot be reached or answers with a redirect is `unavailable`
(`503`); a success answer that is not the documented body is `internal`
(`502`).

## Tests

`pnpm test` runs the tests in `test/`. They import the package only by its name
`@fundusstack/api-client`, as its consumers do.
