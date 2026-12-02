# 0018: The JSON:API client core in @funduslabs/api-client

- Status: accepted
- Date: 2026-12-02
- Builds on: [G-0012](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0012-platform-api-and-access-model.md) §11 (one hand-written SDK per service),
  [G-0005](https://github.com/funduslabs/workspace/blob/main/docs/decisions/G-0005-repository-per-product.md) (products use published versions)

## Context

Every service gets one hand-written SDK on the types generated from its
OpenAPI document. `@funduslabs/platform-sdk` grew a JSON:API client core
for that: error answers mapped to `FundusError` (with `details.errors` and
`Retry-After`), reading and checking resources and pages, `filter[…]` and
list queries, page iteration with loop protection, a `fetch` wrapper that
refuses redirects and maps an unreachable service to `unavailable`, and the
module transport `moduleFetch`. The first product SDK,
`@funduslabs/mcp-gateway-sdk`, needed the same core and copied it. Every
further product SDK would copy it again, and fixes would drift.

## Decision

1. **A package of its own, `@funduslabs/api-client`**, not a subpath of
   `platform-sdk`. The core is not about the platform: a product SDK uses it
   without the platform's generated types, resources or React hooks, and it
   changes and is released on its own. It depends on `@funduslabs/core`
   only; `platform-sdk` and every product SDK depend on it.
2. **`createJsonApiClient({ service })`** binds the parts whose errors name
   the service (`reach`, `answerOf`, `toError`, `malformedAnswer`,
   `toResource`, `nextCursor`, `readDocument`, `readResource`,
   `readResourcePage`, `readPages`, `listOperations`), so the platform's
   messages stay "The platform answered …" and a product's read "The
   gateway answered …". Service-neutral helpers (`filterQuery`, `listQuery`,
   `jsonApiAccept`, `signalOption`, `readRetryAfter`) and the shared types
   (`FetchFunction`, `JsonApiAnswer`, `ListInput`, `SortedListInput`,
   `ListOperations`, `PageCursor`, `RequestOptions`, `ResourcePage`,
   `ResourceReading`, `ModuleFetchTransport`) are plain exports.
3. **`moduleFetch` moves with it.** It is the browser transport of every
   SDK a module uses; `platform-sdk` re-exports the same function and
   types, so existing imports keep working.
4. **What stays in the SDK:** origin and tenant routing, credentials and
   their renewal, id checks and the resources themselves. They differ per
   service and per transport.

## Consequences

- `platform-sdk` uses the package with no change in behaviour or public
  API; `PlatformPage` becomes an alias of `ResourcePage`.
- Product SDKs drop their copies and depend on the published
  `@funduslabs/api-client` (G-0005).
- A change to the core is released once and reaches every SDK through its
  dependency range.
