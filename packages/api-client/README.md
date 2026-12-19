# @fundusstack/api-client

The JSON:API client core every Fundus SDK builds its resources on:
`@fundusstack/platform-sdk` and the product SDKs (`@fundusstack/mcp-gateway-sdk`, …).
Each SDK sends its requests with `openapi-fetch` on the types generated from
its service's OpenAPI document; this package reads the answers. Every
failure is an `IApiError` value in an `IResult` of `@fundusstack/core`; nothing throws.

| Export                | Purpose                                                                                                                                                                                          |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `createJsonApiClient` | `createJsonApiClient({ service: "gateway" })` → the parts below, every error naming the service                                                                                                  |
| `filterQuery`         | `filter[…]` parameters: lists joined as "any of", `null` as `null`; ambiguous values refused                                                                                                     |
| `listQuery`           | Query of one page: `filter[…]`, `sort`, `page[size]`, `page[after]`                                                                                                                              |
| `jsonApiAccept`       | `accept: application/vnd.api+json` for a JSON:API read                                                                                                                                           |
| `signalOption`        | The `signal` option of an `openapi-fetch` request, none without a signal                                                                                                                         |
| `readRetryAfter`      | `Retry-After` of an answer in seconds as `{ retryAfter }`                                                                                                                                        |
| `moduleFetch`         | Transport of a product module in the browser: `moduleFetch(usePlatform().fetch)`                                                                                                                 |
| `IFetchFunction`, …   | `IJsonApiAnswer`, `IListSelection`, `ISortedListSelection`, `IListOperations`, `IPageCursor`, `IRequestSettings`, `IResourcePage`, `IResourceReading`, `IModuleFetchTransport`, `IJsonApiClient` |

## The client core

```ts
import { z } from "zod";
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

const serverSchema: z.ZodType<Server> = z.object({ id: z.string(), name: z.string() });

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
      (value) => toResource(value, { operation, type: "servers", schema: serverSchema }),
    ),
  ),
};
```

| Member             | What it does                                                                                                                                                                                                                                   |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `reach`            | Wraps `fetch`: redirects refused; a request it cannot send is answered with an error document (`toErrorResponse`): `unavailable` (`503`), `client_closed_request` (`499`) once aborted, or the code and status of a coded error of the `fetch` |
| `answerOf`         | Awaits an `openapi-fetch` request; a body that is not JSON → `internal` (`502`)                                                                                                                                                                |
| `toError`          | Error answer → `IApiError` (see [Errors](#errors))                                                                                                                                                                                             |
| `readResource`     | One resource, read with `toResource` by its `IResourceReading` (`operation`, `type`, `schema`)                                                                                                                                                 |
| `readDocument`     | `data` of a JSON:API document, read with the SDK's own `toItem`                                                                                                                                                                                |
| `readResourcePage` | One page of a list: each item of `data` read with `toItem`, the `page[after]` cursor of `links.next`                                                                                                                                           |
| `readPages`        | Async iterator over every item, page by page; a repeated cursor → `internal` (`502`)                                                                                                                                                           |
| `listOperations`   | `{ list, page }` of a list on the read of one page                                                                                                                                                                                             |
| `toResource`       | A resource object of the expected `type` as its attributes and `id`, flat, parsed with the zod `schema` of the reading                                                                                                                         |
| `nextCursor`       | The `page[after]` cursor of a `links.next` URL                                                                                                                                                                                                 |
| `malformedAnswer`  | The `internal` (`502`) error of a success answer with an undocumented body                                                                                                                                                                     |

`IResourceReading<TResource>` names the `operation` (for errors), the JSON:API
`type` and the zod `schema` of the resource: its attributes with `id`. The
schema gives the type of the resource, so no type argument is passed.
`toResource` checks the type and the `id`, then parses `{ ...attributes, id }`
with the schema: attributes the schema does not name are dropped (zod's
`z.object` strips them), and a resource that does not match it is `internal`
(`502`) like any malformed answer.

Origins, tenant routing, credentials and id checks stay in each SDK: they
differ per service and per transport.

## Errors

An `IApiError` has the `code` and `detail` of the first error object of a
JSON:API error document and the HTTP `status`; `errors` holds every error
object in the shape `@fundusstack/server` writes, `retryAfter` the seconds of
`Retry-After`, `cause` what caused it (never shown to people). Every reader
(`answerOf`, `readDocument`, `readResource`, `readResourcePage`, `toResource`,
`nextCursor`, `filterQuery`, `listQuery`) returns an `IResult`, and `list`
yields one result per item, a failure as its last. `toErrorResponse(error)`
is the answer a transport gives in place of a request it could not send. An answer without an error document gets its code by status
(`400` `bad_request`, `401` `unauthenticated`, `403` `forbidden`, `404`
`not_found`, `409` `conflict`, `429` `rate_limited`, else `internal`). A
service that cannot be reached or answers with a redirect is `unavailable`
(`503`); a success answer that is not the documented body is `internal`
(`502`).

## Tests

`pnpm test` runs the tests in `test/`. They import the package only by its name
`@fundusstack/api-client`, as its consumers do.
