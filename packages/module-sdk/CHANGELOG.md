# @fundusstack/module-sdk

## 0.6.0

### Minor Changes

- 1681358: Breaking: `Result`, `Ok` and `Err` are replaced by `IResult<TValue, TError>`, and
  the flag `ok` of a result is now `isOk`. The error codes of `FundusError` are
  those of the new registry `ERROR_CODES`; another code no longer compiles.

  `core` also exports the error value `IError`, `isErrorCode` and `memoize`.
  `FundusError` is deprecated.

- edb8908: Events take the plain webhook envelope: `id`, `type`, `tenantId`, `occurredAt`, `actor`, `data` and an
  optional `audience`.

  Breaking:

  - `FundusEvent`, `createEvent`, `source` and `Actor.displayName`/`pseudonymous` are gone; use
    `EventEnvelope`. An actor has `type` (`user`, `service_account`, `operator`, `system`), `id` (not for
    `system`) and `act`; a pseudonym is recognised by its `psn_` id.
  - Every event type is `<slug>.<resource>.<event>`: the platform's start with `platform.`
    (`platform.user.deleted`), and `POST /events` accepts only types that start with the sending product's slug.
    Webhook subscribers in `fundus.config.yaml` need the new names; stored tenant subscriptions are migrated.
  - `POST /events` refuses any other member of the actor. `platform.tenant.created` has no `slug` in `data`,
    `platform.tenant.owner_access_reset` no `reason`.
  - `defineOutbox` takes no `source`; `createPseudonymizer` takes `slug` instead of `eventPrefix` and `source`,
    and emits `<slug>.pseudonym.reidentified`.

### Patch Changes

- 1681358: A `code` of an error answer that is not in the error code registry is replaced
  by the code of its HTTP status (`internal` for a `FundusError` of another copy
  of `core`); the sent code stays in `details.errors` or the `cause`.
- Updated dependencies [1681358]
- Updated dependencies [edb8908]
- Updated dependencies [c6b048d]
  - @funduslabs/core@0.2.0

## 0.5.1

### Patch Changes

- 17850f6: Permission ids are `<slug>.<name>` (`mcp-gateway.use`, before `mcp_gateway.use`), and the `namespace` of a permission is the slug. SpiceDB names are unchanged (`mcp_gateway_use`); `@funduslabs/authz` translates with `spiceDbPermissionNameOf`, and stored roles and assignments are migrated. Evaluations accept ids besides SpiceDB names. New platform permissions, held by owners only until assigned: `platform.manage_modules`, `platform.develop_modules` and `platform.manage_services`.

## 0.5.0

### Minor Changes

- 562d74b: A module exposes one object, the result of `defineModule`, and everything it adds, its pages and navigation included, is a plugin of an extension point.

  - `defineModule({ slug, version, platform, isEnabled, extensionPoints, plugins, listeners })`. `platform`, the range of platform versions, is required and set by hand until the build preset sets it.
  - `defineExtensionPoint` with the kinds `component`, `value` and `meta`, a `version`, `isMultiple` and a `meta` schema of any Standard Schema library, `localizedText` and `type<T>()`.
  - `definePlugin(extensionPoint, plugin)`, typed from its extension point, with optional `order` and `isEnabled`. The host checks every plugin against the definition its owner offers (kind, `isMultiple`, `meta` schema) and ignores one that does not fit.
  - `usePlugin(extensionPoint)`: the enabled plugins of enabled modules, a list or one plugin, sorted by `order`, registration order and position. `component` plugins render lazily in a loading state, an error boundary and the platform context of their module; `value` plugins have `load()`.
  - The extension points of the host: `platformRoutes` (`platform.routes`, mounted only below `/<slug>`), `platformNavigationItems`, `platformCommands` (the command menu) and `platformHomeWidgets`.
  - New entry `@funduslabs/module-sdk/host`: `createPluginRegistry` with the checks of the host as results with a reason (module defective, plugin ignored, first plugin used), `isEnabled` run again by `setContext`, `PluginRegistryProvider`, `createModulePagesRoute`, which returns an error instead of throwing, and `PLATFORM_EXTENSION_POINTS`.

  **Breaking:** the host functions moved from `@funduslabs/module-sdk` to `@funduslabs/module-sdk/host`: `createPlatform`, `createEventStream`, `createPlatformFetch`, `createModuleRoute`, `isModuleRoutes`, `isOwnOriginPath` and `PlatformProvider`, with their types. A host must still import the root entry, so that Module Federation provides the shared SDK.

  Deprecated, removed when the host loads modules by their module configuration: `defineRoutes`, `ModuleRoutes`, `CreateModuleRoutes`, `DefineRoutesOptions`, `PLATFORM_SLOTS`, `PlatformSlot`, `createModuleRoute` and `isModuleRoutes`.

## 0.4.0

### Minor Changes

- eae74e7: New `useRequestedAction(action, onRequest)`: a page answers a command of the host's command menu (`?action=<action>`, from `commands` of the manifest) by calling `onRequest` once, for example to open its create dialog, and the parameter is removed from the address so going back or reloading does not repeat it.

## 0.3.0

### Minor Changes

- f8e3151: `isOwnOriginPath` is exported for hosts: whether a path stays on the page's own origin. `module-platform` checks the return target of its sign-in screen with it.

  `createPlatformFetch` no longer needs a secure context: its default `x-request-id` is a random UUID from `crypto.getRandomValues` instead of `crypto.randomUUID`, which browsers offer on HTTPS and `localhost` only.

## 0.2.1

### Patch Changes

- 094849c: `usePlatform().fetch` keeps `Retry-After` of an error answer: its seconds are in `details.retryAfter` of the `FundusError`, as `@funduslabs/platform-sdk` reports them.

## 0.2.0

### Minor Changes

- 0512a3a: `PLATFORM_SLOTS` and `PlatformSlot`: the slots `module-platform` offers itself (`platform.home.widgets`), which a product fills with a `targetVersion` of the platform version (ADR G-0016 §7.1).

## 0.1.0

### Minor Changes

- d272382: Add `@funduslabs/module-sdk`, the module contract of ADR G-0016 §4: `defineRoutes` for a remote's `./routes`, `usePlatform()` with principal, tenant, product, permissions, `fetch` (relative paths, session cookie, request id and `traceparent`, no redirects or credential headers, errors as `FundusError`), `useEvents`, toasts and i18next-based i18n in English and German, the router context of loaders, the host side (`createPlatform`, `createModuleRoute`, `createEventStream`, `createPlatformFetch`) and a test provider for Vitest and Storybook in `@funduslabs/module-sdk/testing`.

### Patch Changes

- Updated dependencies [3538908]
  - @funduslabs/core@0.1.1
