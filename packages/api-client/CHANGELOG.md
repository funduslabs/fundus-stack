# @fundusstack/api-client

## 0.84.0

### Minor Changes

- Everything in the repository now has one version: every package, image and chart.

## 0.5.11

### Patch Changes

- Updated dependencies [54b0eff]
  - @fundusstack/core@0.21.0

## 0.5.10

### Patch Changes

- Updated dependencies [d94c2ce]
  - @fundusstack/core@0.20.0

## 0.5.9

### Patch Changes

- Updated dependencies [0c47665]
- Updated dependencies [ea9efee]
  - @fundusstack/core@0.19.0

## 0.5.8

### Patch Changes

- Updated dependencies [100783f]
  - @fundusstack/core@0.18.0

## 0.5.7

### Patch Changes

- Updated dependencies [6fe8b99]
  - @fundusstack/core@0.17.0

## 0.5.6

### Patch Changes

- Updated dependencies [c1f727c]
  - @fundusstack/core@0.16.0

## 0.5.5

### Patch Changes

- Updated dependencies [3793c26]
  - @fundusstack/core@0.15.0

## 0.5.4

### Patch Changes

- Updated dependencies [f7db930]
  - @fundusstack/core@0.14.0

## 0.5.3

### Patch Changes

- Updated dependencies [a728840]
  - @fundusstack/core@0.13.0

## 0.5.2

### Patch Changes

- Updated dependencies [9e3c5cb]
  - @fundusstack/core@0.12.0

## 0.5.1

### Patch Changes

- Updated dependencies [1d11e96]
  - @fundusstack/core@0.11.0

## 0.5.0

### Minor Changes

- def734b: **Breaking:** `toResource` and `readResource` parse a resource with a zod schema instead of asserting its type.
  `IResourceReading` is generic, `IResourceReading<TResource>`, and has a new member `schema: z.ZodType<TResource>`,
  the schema of the resource: its attributes with `id`. Callers drop the type argument and pass a schema in the
  reading: `toResource(value, { operation, type: "servers", schema: serverSchema })`. Attributes the schema does not
  name are dropped, and a resource that does not match its schema is `internal` (`502`) like any malformed answer.
  `zod` is a dependency now.

## 0.4.2

### Patch Changes

- 149fd9d: Document every parameter and return value of the exported functions and every property of the interfaces in
  JSDoc, and drop citations of old decisions from the comments. No change to the code.
- Updated dependencies [149fd9d]
  - @fundusstack/core@0.10.4

## 0.4.1

### Patch Changes

- 28858a1: `readResourcePage` and `filterQuery` are split into smaller functions, and the internal readers take their request, operation and reader as one argument (07 Code style § 7.9 (1), (6)). The API and its behaviour do not change.

## 0.4.0

### Minor Changes

- 981731b: Breaking for `@fundusstack/api-client`: names and types follow 07 Code style § 7.6 and § 7.7. Every exported interface is named `I<Name>` (`IApiError`, `IJsonApiClient`, `IListOperations`, `IResourcePage`, …); `JsonApiClientInput` is `ICreateJsonApiClientArgs`; what every request or list takes has a name of its own: `RequestOptions` → `IRequestSettings`, `ListInput` → `IListSelection`, `SortedListInput` → `ISortedListSelection`; `FetchFunction` is an interface with a call signature. The other packages and the host follow the renames.

## 0.3.8

### Patch Changes

- Updated dependencies [af86488]
  - @fundusstack/core@0.10.0

## 0.3.7

### Patch Changes

- a2320e8: Module-level values follow 07 Code style § 7.12: arrays and objects of literals are `as const`, sets of names are `as const` arrays, and objects created once and shared (the platform's JSON:API client, the key material of key rings and TLS identities, the address lists of OAuth checks, the MSW worker of stories) come from memoized `use<Name>` functions. `module-sdk` reads `CI` in a `config/` function. The public API is unchanged.
- Updated dependencies [f2f7f17]
  - @fundusstack/core@0.9.1

## 0.3.6

### Patch Changes

- 4565ab2: The source files lie in the folders of 07 Code style § 7.2 (`constants/`, `errors/`, `services/`). The public API is unchanged.

## 0.3.5

### Patch Changes

- Updated dependencies [ee3ace6]
  - @fundusstack/core@0.9.0

## 0.3.4

### Patch Changes

- Updated dependencies [4b1a73e]
  - @fundusstack/core@0.8.0

## 0.3.3

### Patch Changes

- Updated dependencies [0021684]
  - @fundusstack/core@0.7.0

## 0.3.2

### Patch Changes

- d5a5b08: A coded error that the `fetch` of a transport throws, such as the `FundusError` of the platform's `fetch` in the
  browser, keeps its error objects (with the `source.pointer` of a refused member) and its `retryAfter`. Before, a
  module in the browser could not tell which field the platform refused, and lost `Retry-After`.

## 0.3.1

### Patch Changes

- Updated dependencies [70a6a04]
  - @fundusstack/core@0.6.0

## 0.3.0

### Minor Changes

- e4f2b38: Breaking: every failure is an `ApiError` value (`code`, `detail`, `status`, `errors`, `retryAfter`, `cause`) in an
  `IResult` instead of a thrown `FundusError`. `answerOf`, `readDocument`, `readResource`, `readResourcePage`,
  `toResource`, `nextCursor`, `filterQuery` and `listQuery` return results; `toError` and `malformedAnswer` return an
  `ApiError`; the item readers passed to `readDocument` and `readResourcePage` return results; `readPages` and `list`
  yield one result per item, a failure as the last. `reach` answers a request it cannot send with an error document
  (`toErrorResponse`, new) instead of rejecting: `unavailable`, `client_closed_request` once aborted, or the code and
  status of a coded error of the `fetch`. `createJsonApiClient` no longer throws for a blank service name; it names it
  "service".

## 0.2.2

### Patch Changes

- Updated dependencies [cb1fdad]
  - @fundusstack/core@0.5.0

## 0.2.1

### Patch Changes

- Updated dependencies [f970adb]
  - @fundusstack/core@0.4.0

## 0.2.0

### Minor Changes

- bef1074: **Breaking:** the packages move from `@funduslabs` on GitHub Packages to
  `@fundusstack` on npm (`https://registry.npmjs.org/`). The code is the same;
  only the scope and the registry change. Releases of the old names stop, and
  the old names are deprecated.

  Migrate a consumer once:

  1. Replace the scope in every `package.json`, import, filter and script, for
     example with
     `git grep -lz '@funduslabs' | xargs -0 perl -pi -e 's/\@funduslabs\b/\@fundusstack/g'`.
  2. Point the scope at npm instead of GitHub Packages. The packages are
     restricted, so reading them needs a token of the npm organisation
     `fundusstack`. In `.npmrc`:

     ```ini
     @fundusstack:registry=https://registry.npmjs.org/
     //registry.npmjs.org/:_authToken=${NODE_AUTH_TOKEN}
     ```

     In CI, set `NODE_AUTH_TOKEN` to a read-only npm token for `@fundusstack`
     (`actions/setup-node` with `registry-url: https://registry.npmjs.org`).
     Locally, run `npm login` as a member of the organisation.

  3. Run `pnpm install` to rewrite the lockfile.

### Patch Changes

- 1dcf6ff: Every export declares its type, so the package compiles with
  `isolatedDeclarations`. The types of the exports do not change.
- d62e3c0: The tests moved from `src/` to `test/` and import the package only by its name. The published code is
  unchanged.
- Updated dependencies [a3ce32a]
- Updated dependencies [1dcf6ff]
- Updated dependencies [f1aff68]
- Updated dependencies [e1d70d0]
- Updated dependencies [bef1074]
- Updated dependencies [1ae137e]
  - @fundusstack/core@0.3.0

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
