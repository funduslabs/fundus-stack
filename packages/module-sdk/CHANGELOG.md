# @funduslabs/module-sdk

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
