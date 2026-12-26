# @fundusstack/manifest

## 0.84.0

### Minor Changes

- Everything in the repository now has one version: every package, image and chart.

## 0.12.2

### Patch Changes

- Updated dependencies [54b0eff]
  - @fundusstack/core@0.21.0

## 0.12.1

### Patch Changes

- Updated dependencies [d94c2ce]
  - @fundusstack/core@0.20.0

## 0.12.0

### Minor Changes

- 201361d: The manifest has the optional member `demoFeatures`: the features of a product that are off in demos, each with a `name` and
  a `title`. A product that lists any needs a `requiredPlatformVersion` that knows the member.

### Patch Changes

- Updated dependencies [0c47665]
- Updated dependencies [ea9efee]
  - @fundusstack/core@0.19.0

## 0.11.2

### Patch Changes

- Updated dependencies [100783f]
  - @fundusstack/core@0.18.0

## 0.11.1

### Patch Changes

- Updated dependencies [6fe8b99]
  - @fundusstack/core@0.17.0

## 0.11.0

### Minor Changes

- f36aa37: A manifest declares the secrets the service needs from the secret store of the tenant: `secrets`, each with a `name` (a valid name of an environment variable) and a localized `description`. An admin binds them.

### Patch Changes

- Updated dependencies [c1f727c]
  - @fundusstack/core@0.16.0

## 0.10.6

### Patch Changes

- Updated dependencies [3793c26]
  - @fundusstack/core@0.15.0

## 0.10.5

### Patch Changes

- Updated dependencies [f7db930]
  - @fundusstack/core@0.14.0

## 0.10.4

### Patch Changes

- Updated dependencies [a728840]
  - @fundusstack/core@0.13.0

## 0.10.3

### Patch Changes

- Updated dependencies [9e3c5cb]
  - @fundusstack/core@0.12.0

## 0.10.2

### Patch Changes

- Updated dependencies [1d11e96]
  - @fundusstack/core@0.11.0

## 0.10.1

### Patch Changes

- 366098e: Document every parameter and return value of the exported functions in JSDoc, and drop citations of old
  decisions from the comments. No change to the code.

## 0.10.0

### Minor Changes

- 1926442: Breaking for `@fundusstack/manifest`: names and types follow 07 Code style § 7.6 and § 7.7. Every exported type is named `I<Name>` (`IFundusManifest`, `IParsedManifest`, `IManifestIssue`, `ILocalizedText`, …); `FundusManifestInput`, the manifest as a product writes it, is `IFundusManifestSource`. `IManifestNotification` and `IManifestPermission` are `z.infer` of their schemas, and the constants are in UPPER_SNAKE_CASE. `testing` and the platform follow the renames.

## 0.9.3

### Patch Changes

- Updated dependencies [af86488]
  - @fundusstack/core@0.10.0

## 0.9.2

### Patch Changes

- f2f7f17: Module-level values follow 07 Code style § 7.12: sets of names are `as const` arrays, computed numbers and strings are written as their value, and what was created at import is created on first use: the private address list of webhook checks, the schemas, scenario states and claimed ports of the test helpers (the port claims are released at exit as before, now registered on the first claim). `testing` reads the environment it hands to started services in a `config/` function. The public API is unchanged.
- Updated dependencies [f2f7f17]
  - @fundusstack/core@0.9.1

## 0.9.1

### Patch Changes

- a6ef331: The source files lie in the folders of 07 Code style § 7.2 (`constants/`, `schemas/`, `services/`). The public API is unchanged.

## 0.9.0

### Minor Changes

- ee3ace6: A permission of the manifest takes `isPeopleOnly` (default `false`): no service account may hold it, neither directly, through a role, a team nor as owner (FUN-272).

### Patch Changes

- Updated dependencies [ee3ace6]
  - @fundusstack/core@0.9.0

## 0.8.3

### Patch Changes

- Updated dependencies [4b1a73e]
  - @fundusstack/core@0.8.0

## 0.8.2

### Patch Changes

- Updated dependencies [0021684]
  - @fundusstack/core@0.7.0

## 0.8.1

### Patch Changes

- Updated dependencies [70a6a04]
  - @fundusstack/core@0.6.0

## 0.8.0

### Minor Changes

- a32b274: A notification template takes an optional `link`: the page the notification is about, a path below the product's own
  pages in the console whose whole `{field}` segments are filled from the event's `data`.

  ```ts
  notifications: [{ event: "notes.notebook.shared", title, body, link: "/notebooks/{notebook}" }];
  ```

## 0.7.0

### Minor Changes

- b54ae5d: The manifest has only its target members now: `version`, `module`, `navigation`, `slots` and `events` are refused like
  every unknown member, and a notification's `event` must be `<slug>.<resource>.<event>`. The types
  `ManifestNavigationEntry`, `ManifestSlotOffer` and `ManifestSlotFill` are removed. The events, webhooks and MCP tools of a
  service are declared in its OpenAPI documents, not in the manifest.

## 0.6.0

### Minor Changes

- 5a4c903: A manifest with a member of the earlier format is refused: `manifestVersion`, `id`, `eventPrefix`, `commands`,
  `apiRoutes`, a permission's `label` and a notification's `fields` and `link` are unknown members now. `withCurrentNames`
  and the types `ManifestCommand` and `ManifestApiRoute` are removed. `version`, `module`, `navigation` and `slots` are
  still accepted until the module configuration replaces them, and `events` until products send
  `<slug>.<resource>.<event>` types; a notification may name one of the listed events instead.

### Patch Changes

- Updated dependencies [cb1fdad]
  - @fundusstack/core@0.5.0

## 0.5.1

### Patch Changes

- Updated dependencies [f970adb]
  - @fundusstack/core@0.4.0

## 0.5.0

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
- 2e4763c: The tests moved from `src/` to `test/` and import the package only by its name. The published code is
  unchanged.
- Updated dependencies [a3ce32a]
- Updated dependencies [1dcf6ff]
- Updated dependencies [f1aff68]
- Updated dependencies [e1d70d0]
- Updated dependencies [bef1074]
- Updated dependencies [1ae137e]
  - @fundusstack/core@0.3.0

## 0.4.0

### Minor Changes

- 1681358: Breaking: `Result`, `Ok` and `Err` are replaced by `IResult<TValue, TError>`, and
  the flag `ok` of a result is now `isOk`. The error codes of `FundusError` are
  those of the new registry `ERROR_CODES`; another code no longer compiles.

  `core` also exports the error value `IError`, `isErrorCode` and `memoize`.
  `FundusError` is deprecated.

- 2512fa7: The service manifest is served at `/.well-known/fundus-manifest` and takes the reduced format: `slug`,
  `requiredPlatformVersion`, `name`, `description`, `permissions` with `title` and `description`, `schema`,
  `notifications` with templates and `oauthResources`. A product whose manifest cannot be fetched stays in use
  with the last valid one, and the owner and the admins read why a product is off as `statusReason`.

  Breaking:

  - The contract suite of `@funduslabs/testing` requires the manifest at `/.well-known/fundus-manifest`.
  - In the types of `@funduslabs/manifest`, `id` is now `slug` and a permission's `label` is `title`;
    `manifestVersion`, `version`, `eventPrefix` and `module` are optional.

  The platform still accepts the earlier names, the earlier members and `/fundus-manifest.json`.

### Patch Changes

- Updated dependencies [1681358]
- Updated dependencies [edb8908]
- Updated dependencies [c6b048d]
  - @funduslabs/core@0.2.0

## 0.3.1

### Patch Changes

- 17850f6: Permission ids are `<slug>.<name>` (`mcp-gateway.use`, before `mcp_gateway.use`), and the `namespace` of a permission is the slug. SpiceDB names are unchanged (`mcp_gateway_use`); `@funduslabs/authz` translates with `spiceDbPermissionNameOf`, and stored roles and assignments are migrated. Evaluations accept ids besides SpiceDB names. New platform permissions, held by owners only until assigned: `platform.manage_modules`, `platform.develop_modules` and `platform.manage_services`.

## 0.3.0

### Minor Changes

- 859bd0d: New optional member `commands`: at most 20 entries `{ id, label, path, action?, icon, keywords?, permission? }` of the host's command menu (⌘K), such as "Create notebook". Choosing one opens `/<slug><path>`, with `?action=<action>` when given. Ids are unique and a permission must be `use` or declared. New type `ManifestCommand`. A manifest that uses `commands` needs a platform that knows the member.

## 0.2.0

### Minor Changes

- e63e2fd: Manifest version 1 of ADR G-0016: `manifestVersion`, localized `name`, `description` and permission texts, a required `requiredPlatformVersion` range (`1.x`, `^1.4`), `eventPrefix`, `module.entry`, `navigation`, `notifications`, `slots`, and `routes` renamed to `apiRoutes`. Unknown members are now rejected, paths must be normalized, event types must start with the event prefix, and the rules across members are checked (declared permissions, unique ids, overlapping API routes, slot names, notification placeholders, 256 KiB). New helpers: `satisfiesVersionRange`, `isNormalizedPath`, `namespaceOf`, `remoteNameOf`, `manifestMaxBytes` and the types of the parts. Breaking: manifests of 0.1 no longer validate.

## 0.1.0

### Minor Changes

- 230156a: Add `@funduslabs/manifest`, the schema of `fundus-manifest.json` extracted from service-platform: `manifestSchema`, `validateManifest`, `defineManifest` and the types `FundusManifest` and `FundusManifestInput`.
- 8169895: `oauthResources` accept `{parameter}` segments, e.g. `/mcp/{virtualServer}`, for one OAuth resource per value of the segment (the platform matches a value of unreserved characters without a leading dot). `{` and `}` are only allowed as a whole `{parameter}` segment; every other path stays valid.

### Patch Changes

- Updated dependencies [e1678dc]
- Updated dependencies [d9f1fe2]
- Updated dependencies [4b209a6]
  - @funduslabs/core@0.1.0
