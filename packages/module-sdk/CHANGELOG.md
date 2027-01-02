# @fundusstack/module-sdk

## 0.92.1

### Patch Changes

- Updated dependencies [7f46fc4]
  - @fundusstack/platform-sdk@0.92.1

## 0.92.0

### Patch Changes

- Updated dependencies [62aaa0e]
  - @fundusstack/platform-sdk@0.92.0

## 0.91.0

### Minor Changes

- 57e6997: Add `Form`, `FormProblem` and the props `problem` and `isMissing` of `Field`: fields are checked when the user leaves them, and the submit button stays enabled. The login screen, the secret forms and the `AssignmentEditor` work this way now.

  Add `DatePicker`, placeholders in the shape of what loads (`SkeletonGroup`, `SkeletonValue`, `ListSkeleton`, `DescriptionListSkeleton`, `FieldSkeleton`, `TileGridSkeleton` and `skeleton` of a `DataTable` column), the tone `external` of `Badge` and `Alert`, `size="compact"` of `EmptyState`, `canAddText` of `TagInput`, and `mockApi.isDelayed` for stories. Links in an `Alert` have the colour of its text.

  The chip of a secret links to `/organization/secrets`, where the console shows secrets from this version on: update the console and the products together.

### Patch Changes

- Updated dependencies [af4ad71]
  - @fundusstack/platform-sdk@0.91.0

## 0.90.0

### Patch Changes

- Updated dependencies [90fbf23]
  - @fundusstack/platform-sdk@0.90.0

## 0.89.0

### Minor Changes

- 2b499d7: `DataTable` offers actions per row (`getRowActions`: a menu at the end of the row and on a right click), rows that lead nowhere (`getCanOpenRow`), the row whose details are open (`openRowId`) and a gap between groups of rows (`getHasGapBelow`); `RowMenu` and `RowContextMenu` bring the same menus to other lists. New components: `Drawer` for details beside a list, `SafeDeleteDialog`, `HoverPopover`, `TagInput`, `TagList`, `Tile`, `TileGrid`, `Expandable`, `Highlight` and `PageBackBar`. `PageHeader` takes `back`, a way to the parent page that stays at the top. `Field` can show its description above the control (`isDescriptionFirst`).
- d6b26ad: A module can say what a recording of the screen may show: `createFixedText` marks texts of its translations as readable, `NeverRecord` and `NEVER_RECORDED_PAGE` keep a part or a page out, and everything else is masked. With `hasRecordingMarks: true` in `defineModule`, its pages become recordable. The components mark their own texts and their labels in menus of rows (`IRowAction.label`) take a `ReactNode`. `expectRecordingMarks` of `/playwright` checks a story. The stack trace of `interface_error` now has the column of each frame.
- dc250b7: A module can ask the person who signed in something, with a plugin of the new extension point `platform.sign-in-questions` that renders a `SignInQuestion`: a dialog in the corner that leaves the page usable, one question at a time. With `platform.account.sections` it adds a section to the profile of each person. A plugin of `platform.usage-receivers` can load a function that connects and disconnects its receiver itself (`IConnectUsageReceiver`), so nothing listens before a person agreed.
- 4e32a20: Modules can report how their flows end and which errors their interface had: `useUsageFlow` for a form or dialog, `useUsage` for the rest. A module of the installation receives these usage events with a plugin of the new extension point `platform.usage-receivers`; without one, nothing is collected. No event has an address, an ID, a text or the message of an error. For tests there are `createFakeUsageReceiver` and `usageReceiver` of `createTestPlatform`. `SecretCreateForm` takes `onRefused`.

### Patch Changes

- dcaf42b: The examples of the README import `serverTabs` from `@fundusstack/gateway-sdk/extension-points`, which replaces `@fundusstack/gateway-contracts`.
- 1bdcb2e: A module that registers while the plugins of another module are checked no longer disappears from the console until the next page load.
- Updated dependencies [a0fc578]
  - @fundusstack/platform-sdk@0.89.0

## 0.88.1

### Patch Changes

- @fundusstack/platform-sdk@0.88.1

## 0.88.0

### Minor Changes

- 88794b1: `SupportButton` and `useSupport` let every page offer help without knowing how the installation gives it: the page passes a subject and a message. A module provides the help with the new extension point `platform.support`.

### Patch Changes

- 88794b1: `DropdownMenuItem` with `asChild` renders its child, such as a link, instead of failing.
- Updated dependencies [fbfe1a7]
  - @fundusstack/platform-sdk@0.88.0

## 0.87.0

### Minor Changes

- f19edfd: `service-gateway`, the single entry point of an installation, is now called `service-proxy`. The slug `gateway` is free for a
  product, and the platform reserves `proxy` instead. Update every service, chart and configuration of an installation together: an old
  and a new part do not work with each other.

  | Before                                                   | Now                                               |
  | -------------------------------------------------------- | ------------------------------------------------- |
  | Image, chart and Helm values `service-gateway`           | `service-proxy`                                   |
  | Section `gateway:` of `fundus.config.yaml`               | `proxy:`; a file with only the old one is refused |
  | Common name and `client_id` `service-gateway`            | `service-proxy`                                   |
  | Audience `gateway` of the way out (`WAY_OUT_AUDIENCE`)   | `proxy`                                           |
  | Service `<release>-service-gateway-way-out`              | `<release>-service-proxy-way-out`                 |
  | `/api/platform/v1/gateway-routes`                        | `/api/platform/v1/proxy-routes`                   |
  | Events `platform.gateway_route.*`                        | `platform.proxy_route.*`                          |
  | `gatewayRoutes`, `IGatewayRoute` and the types around it | `proxyRoutes`, `IProxyRoute`                      |

  A migration renames the table of the routes and keeps its rows; webhook subscriptions to the old event types follow. `loadFundusConfig` takes
  `formerSection`, the name a section had before.

### Patch Changes

- Updated dependencies [f19edfd]
  - @fundusstack/platform-sdk@0.87.0

## 0.86.0

### Minor Changes

- d8381f7: The danger colours are a warmer red that goes with the orange accent: `--fui-danger`, `--fui-danger-hover`, `--fui-danger-subtle` and `--fui-danger-fg`.
- d8381f7: `FileDropzone` is a dashed box that takes a file, dragged onto it or chosen after a click. A file dropped beside it no longer replaces the page.
- d8381f7: `InfoPopover` is an "i" that explains what is next to it, with a title and optional buttons, on hover, click, tap and by keyboard. `Field` shows one beside its control with `info`.
- d8381f7: `Logo` shows a transparent logo on the same light grey in both themes, and one with its own background without a box. Its `background` prop is gone: remove it.
- 184b6f2: Modules can add pages among the organization's pages, at `/organization/<path>`, with the new extension point `platform.organization.pages`. The console no longer has the pages "Fundus Products" and "Support" of its own: an installation that wants them adds a module with them.
- d8381f7: `SaveBar` saves or discards the changes of a page: it slides in at the bottom of the content while there are unsaved changes. In an `AppShell` it takes its own room below the scrolling area and covers nothing.
- d8381f7: `SidebarItem` takes sub-items (`items`, `isOpen`), inset below the entry. The console shows the plugins of `platform.organization-settings.sections` on the page "Product Settings", no longer below the organization settings. A section can have a `description` beside its `title`.

### Patch Changes

- d8381f7: `CardHeader` has the full bottom space when nothing follows it in the card.

  Two `CardFooter`s in one card stack without a gap between them.

- d8381f7: A `danger-ghost` button is filled red on hover instead of a light red background.
- d8381f7: A button that opens a dialog, a confirmation or a sheet shrinks a little while pressed, as every other button does.
- d8381f7: A read-only `Input` or `Textarea` looks read-only: flat, on a grey background, with a grey outline when focused.
- f0d4d88: The English buttons and titles of the components are in title case, such as "Create Secret", "Load More" and "Sign In to Fundus". A test that compares them exactly needs the new spelling.
- Updated dependencies [39fb2c2]
- Updated dependencies [39fb2c2]
- Updated dependencies [39fb2c2]
  - @fundusstack/platform-sdk@0.86.0

## 0.85.0

### Patch Changes

- @fundusstack/platform-sdk@0.85.0

## 0.84.0

### Minor Changes

- `@fundusstack/module-sdk` replaces `@fundusstack/ui`, which is no longer published. Nothing either exports changed, only
  where it is imported from:

  | Before                            | Now                                         |
  | --------------------------------- | ------------------------------------------- |
  | `@fundusstack/ui`                 | `@fundusstack/module-sdk/components`        |
  | `@fundusstack/ui/styles.css`      | `@fundusstack/module-sdk/styles/styles.css` |
  | `@fundusstack/ui/theme.css`       | `@fundusstack/module-sdk/styles/theme.css`  |
  | `@fundusstack/module-sdk/testing` | `@fundusstack/module-sdk/fakes`             |

  The host shares `@fundusstack/module-sdk` with its root and `/components` instead of `@fundusstack/ui`, so host and
  modules must be built with this version. `react-dom` is no longer an optional peer dependency.

- Everything in the repository now has one version: every package, image and chart.

## 0.82.1

### Patch Changes

- Updated dependencies [dcbf3da]
  - @fundusstack/ui@3.10.1

## 0.82.0

### Patch Changes

- Updated dependencies [54b0eff]
- Updated dependencies [046f27b]
- Updated dependencies [d3d932f]
  - @fundusstack/core@0.21.0
  - @fundusstack/platform-sdk@0.41.0
  - @fundusstack/ui@3.10.0
  - @fundusstack/secrets@0.15.4

## 0.81.0

### Minor Changes

- a930000: `useFeature` returns `onContact` for a feature that is off in a demo. Pass it to `FeatureOffInDemo` next to `contactUrl`, so the platform
  learns at which feature somebody opened "Talk to us". It is absent when the installation does not want to know.
- 2d486be: A module can offer a guided tour through its own pages with the new extension point `platformTours` (`platform.tours`): `title`,
  `description`, `path` and an optional `action`. The host offers tours in demos only.

### Patch Changes

- Updated dependencies [f06c99c]
- Updated dependencies [42b6eef]
- Updated dependencies [9bc0c25]
- Updated dependencies [d94c2ce]
- Updated dependencies [0e2bc8e]
  - @fundusstack/ui@3.9.0
  - @fundusstack/platform-sdk@0.40.0
  - @fundusstack/core@0.20.0
  - @fundusstack/secrets@0.15.3

## 0.80.2

No changes in this release.

## 0.80.1

No changes in this release.

## 0.80.0

### Minor Changes

- e4e5e14: `useFeature(name)` tells a module whether a feature that is off in demos is available, with the address for questions. The
  test platform and the story helpers take `demoMode`, `createPlatformRuntime` too.
- b9d95e6: `SecretField` shows the explanation and "Talk to us" in place of the form of a new secret in a demo.

### Patch Changes

- Updated dependencies [aa1c0c4]
- Updated dependencies [a8159cc]
- Updated dependencies [0c47665]
- Updated dependencies [1327755]
- Updated dependencies [7d3a9bd]
- Updated dependencies [f708eaf]
- Updated dependencies [236a164]
- Updated dependencies [f712034]
- Updated dependencies [ea9efee]
  - @fundusstack/platform-sdk@0.39.0
  - @fundusstack/core@0.19.0
  - @fundusstack/ui@3.8.0
  - @fundusstack/secrets@0.15.2

## 0.79.1

No changes in this release.

## 0.79.0

### Patch Changes

- Updated dependencies [cfc711e]
  - @fundusstack/platform-sdk@0.38.0

## 0.78.0

No changes in this release.

## 0.77.0

No changes in this release.

## 0.76.0

No changes in this release.

## 0.75.0

No changes in this release.

## 0.74.2

### Patch Changes

- Updated dependencies [100783f]
  - @fundusstack/core@0.18.0
  - @fundusstack/platform-sdk@0.37.1
  - @fundusstack/secrets@0.15.1
  - @fundusstack/ui@3.7.1

## 0.74.1

No changes in this release.

## 0.74.0

### Minor Changes

- fb43099: `UrlField` is the field for the URL of a customer's system: people enter a custom URL or choose an address that a module offers with a plugin of the new extension point `platformUrlSources` (`platform.url-sources`). The value stays a plain URL, in which the field recognises an address again. `useUrlSource` tells a form where a URL leads, for example whether it needs a client certificate.

### Patch Changes

- Updated dependencies [20445b6]
  - @fundusstack/ui@3.7.0

## 0.73.0

### Patch Changes

- Updated dependencies [762db2a]
  - @fundusstack/platform-sdk@0.37.0

## 0.72.1

No changes in this release.

## 0.72.0

### Minor Changes

- ce4de0c: `SecretField` goes into folders that a secret source backs, level by level, and says when the source does not answer or refuses the platform. Secrets and folders that no reference can name are shown but cannot be chosen, and "Create new secret here" does not show in such a folder, because it is read-only.
- 9e55b88: Module tests of `defineModuleTestConfig` no longer use a server that already listens on their port, which may serve the Storybook of another checkout: they fail and say so. `FUNDUS_REUSE_TEST_SERVER=1` allows it.

### Patch Changes

- Updated dependencies [76bdff4]
- Updated dependencies [c84e5a7]
- Updated dependencies [729243e]
  - @fundusstack/platform-sdk@0.36.1
  - @fundusstack/ui@3.6.0

## 0.71.1

### Patch Changes

- 74800e9: The `FundusError` of a refused request keeps the `meta` of every error object in `details.errors`, e.g. the consumers that block a deletion.
- Updated dependencies [430f4af]
- Updated dependencies [593df69]
- Updated dependencies [fea644c]
  - @fundusstack/ui@3.5.0

## 0.71.0

### Minor Changes

- 16adc69: Add `SecretField`, the field for a reference `secret://<folder>/<NAME>` to a secret of the platform: a chip with the source and status that links to the secret and, with `onChange`, a picker that searches and browses the secrets the user may use, offers the ones chosen last and creates a new secret where the user may write. The package now depends on `@fundusstack/ui`, `@fundusstack/platform-sdk` and `@fundusstack/secrets`.

### Patch Changes

- Updated dependencies [6fe8b99]
- Updated dependencies [b1c4d01]
- Updated dependencies [1812d96]
- Updated dependencies [17f5394]
- Updated dependencies [e973340]
- Updated dependencies [2267af1]
- Updated dependencies [e01bf6e]
  - @fundusstack/core@0.17.0
  - @fundusstack/platform-sdk@0.36.0
  - @fundusstack/secrets@0.15.0
  - @fundusstack/ui@3.4.0

## 0.70.0

### Patch Changes

- Updated dependencies [c1f727c]
  - @fundusstack/core@0.16.0

## 0.69.0

### Patch Changes

- Updated dependencies [3793c26]
  - @fundusstack/core@0.15.0

## 0.68.0

### Patch Changes

- Updated dependencies [f7db930]
  - @fundusstack/core@0.14.0

## 0.67.1

No changes in this release.

## 0.67.0

No changes in this release.

## 0.66.0

No changes in this release.

## 0.65.0

### Patch Changes

- Updated dependencies [a728840]
  - @fundusstack/core@0.13.0

## 0.64.1

No changes in this release.

## 0.64.0

No changes in this release.

## 0.63.0

### Minor Changes

- 85ea3bd: The host offers the extension point `platform.organization-settings.sections` (`platformOrganizationSettingsSections`): a module adds a section with a `title` to the organization settings page, below the host's own settings. A section that needs a permission sets `isEnabled`. The development host shows these plugins too.

## 0.62.0

No changes in this release.

## 0.61.0

No changes in this release.

## 0.60.1

### Patch Changes

- Updated dependencies [9e3c5cb]
  - @fundusstack/core@0.12.0

## 0.60.0

No changes in this release.

## 0.59.1

No changes in this release.

## 0.59.0

No changes in this release.

## 0.58.0

No changes in this release.

## 0.57.1

No changes in this release.

## 0.57.0

No changes in this release.

## 0.56.0

No changes in this release.

## 0.55.0

### Patch Changes

- Updated dependencies [1d11e96]
  - @fundusstack/core@0.11.0

## 0.54.0

No changes in this release.

## 0.53.0

No changes in this release.

## 0.52.2

No changes in this release.

## 0.52.1

No changes in this release.

## 0.52.0

No changes in this release.

## 0.51.0

No changes in this release.

## 0.50.0

No changes in this release.

## 0.49.0

No changes in this release.

## 0.48.4

### Patch Changes

- 5977f75: Split `createEventStream` and `createTestPlatform` into files of at most 200 lines: the connection and the parsing of
  a message of the realtime channel, and the page of the test platform, are files of their own. No change to the public
  API or to what they do.

## 0.48.3

No changes in this release.

## 0.48.2

### Patch Changes

- 06c9e5e: Drop the JSDoc comments of the implementation signatures of `useEvent`, `usePlugin` and `executeStatement`; these
  functions are documented on their overload signatures. No change to the code.

## 0.48.1

No changes in this release.

## 0.48.0

No changes in this release.

## 0.47.11

No changes in this release.

## 0.47.10

No changes in this release.

## 0.47.9

No changes in this release.

## 0.47.8

No changes in this release.

## 0.47.7

### Patch Changes

- d2b254d: Document every parameter and return value of the exported functions and every property of the interfaces in
  JSDoc, and drop citations of old decisions from the comments. No change to the code.

## 0.47.6

### Patch Changes

- c7d6dae: Split the long and complex functions of the event stream, the event bus, the plugin registry, the test platform, the dev host and the module checks, and replace the type assertions with type guards and `Reflect.get`. No change to behaviour or the public API.

## 0.47.5

No changes in this release.

## 0.47.4

No changes in this release.

## 0.47.3

No changes in this release.

## 0.47.2

No changes in this release.

## 0.47.1

### Patch Changes

- Updated dependencies [149fd9d]
  - @fundusstack/core@0.10.4

## 0.47.0

No changes in this release.

## 0.46.0

No changes in this release.

## 0.45.6

No changes in this release.

## 0.45.5

No changes in this release.

## 0.45.4

No changes in this release.

## 0.45.3

No changes in this release.

## 0.45.2

### Patch Changes

- Updated dependencies [6a740dd]
  - @fundusstack/core@0.10.3

## 0.45.1

### Patch Changes

- Updated dependencies [5632db4]
  - @fundusstack/core@0.10.2

## 0.45.0

No changes in this release.

## 0.44.5

No changes in this release.

## 0.44.4

No changes in this release.

## 0.44.3

No changes in this release.

## 0.44.2

### Patch Changes

- Updated dependencies [b3be855]
  - @fundusstack/core@0.10.1

## 0.44.1

No changes in this release.

## 0.44.0

No changes in this release.

## 0.43.0

No changes in this release.

## 0.42.1

No changes in this release.

## 0.42.0

### Minor Changes

- 5f2ea7a: The trace id is the only correlation id (policy § 10.7 (5)). Breaking: no service of the stack reads or returns `X-Request-Id` anymore, and no log entry carries `requestId`.

  - `@fundusstack/server`: `RequestFields.requestId` is removed; the request logger carries `traceId` and `spanId`. `createRequestFieldsMiddleware` and `createErrorHandler` return only `traceresponse`. Quote its trace id instead of the request id.
  - `@fundusstack/module-sdk`: `createPlatformFetch` sends only `traceparent`; its option `requestId` is removed.
  - `service-gateway` and `service-platform` neither set `x-request-id` on a forwarded request nor hold it back on the way out; a client's `X-Request-Id` passes like any other header.
  - `@fundusstack/testing`: `proxyToProduct` no longer sends `x-request-id`.

## 0.41.6

No changes in this release.

## 0.41.5

No changes in this release.

## 0.41.4

No changes in this release.

## 0.41.3

No changes in this release.

## 0.41.2

No changes in this release.

## 0.41.1

No changes in this release.

## 0.41.0

No changes in this release.

## 0.40.1

### Patch Changes

- af86488: Use the renamed types of `@fundusstack/core` (`IEventEnvelope`, `IActor`, `ILogger` and the others of 07 Code style § 7.6). No change in behaviour.
- Updated dependencies [af86488]
  - @fundusstack/core@0.10.0

## 0.40.0

No changes in this release.

## 0.39.0

No changes in this release.

## 0.38.1

### Patch Changes

- a2320e8: Module-level values follow 07 Code style § 7.12: arrays and objects of literals are `as const`, sets of names are `as const` arrays, and objects created once and shared (the platform's JSON:API client, the key material of key rings and TLS identities, the address lists of OAuth checks, the MSW worker of stories) come from memoized `use<Name>` functions. `module-sdk` reads `CI` in a `config/` function. The public API is unchanged.
- Updated dependencies [f2f7f17]
  - @fundusstack/core@0.9.1

## 0.38.0

No changes in this release.

## 0.37.3

No changes in this release.

## 0.37.2

No changes in this release.

## 0.37.1

No changes in this release.

## 0.37.0

No changes in this release.

## 0.36.6

No changes in this release.

## 0.36.5

No changes in this release.

## 0.36.4

No changes in this release.

## 0.36.3

No changes in this release.

## 0.36.2

No changes in this release.

## 0.36.1

No changes in this release.

## 0.36.0

### Patch Changes

- Updated dependencies [ee3ace6]
  - @fundusstack/core@0.9.0

## 0.35.0

No changes in this release.

## 0.34.0

No changes in this release.

## 0.33.0

No changes in this release.

## 0.32.0

No changes in this release.

## 0.31.0

### Patch Changes

- Updated dependencies [4b1a73e]
  - @fundusstack/core@0.8.0

## 0.30.1

No changes in this release.

## 0.30.0

No changes in this release.

## 0.29.0

No changes in this release.

## 0.28.0

No changes in this release.

## 0.27.0

### Patch Changes

- Updated dependencies [0021684]
  - @fundusstack/core@0.7.0

## 0.26.0

No changes in this release.

## 0.25.0

No changes in this release.

## 0.24.0

### Minor Changes

- 9cc9cb5: A module needs only the module SDK for its stories, its Vitest setup and its Playwright module tests. The helpers of
  `@fundusstack/storybook` moved here: `mockApiLoader` and `handlersOf` to `/testing`, the Vite plugin
  `mockServiceWorker()` to the new entry `/storybook`, `setupMockApi()` to `/vitest`, and `defineModuleTestConfig`,
  `test`, `expect`, `openStory`, `expectAccessible`, `updateStoryArgs` and `storyArgCalls` to `/playwright`. The
  interfaces have the `I` prefix now: `IMockApi`, `IMockApiHandlers`, `IMockApiParameter`, `IDefineModuleTestConfigArgs`,
  `IExpectAccessibleOptions`. `msw`, `vite`, `vitest`, `playwright` and `axe-core` are optional peer dependencies: a module
  that installs none of them still builds, its development host included.

## 0.23.0

No changes in this release.

## 0.22.0

No changes in this release.

## 0.21.0

### Patch Changes

- Updated dependencies [70a6a04]
  - @fundusstack/core@0.6.0

## 0.20.0

No changes in this release.

## 0.19.1

No changes in this release.

## 0.19.0

No changes in this release.

## 0.18.1

No changes in this release.

## 0.18.0

No changes in this release.

## 0.17.0

No changes in this release.

## 0.16.0

### Patch Changes

- 92de13f: The `DevHost` stories wait in their `play` until the development host has rendered its heading and `main` landmark, so
  the accessibility check in Storybook and in module tests no longer runs on the loading state.

## 0.15.3

No changes in this release.

## 0.15.2

No changes in this release.

## 0.15.1

### Patch Changes

- 65cf14f: The texts of the development host come from i18next resources in English and German and follow the
  language the developer picks (policy § 7.15 (1)). The module SDK now depends on `i18next`.
- fb17b4a: The default `onError` of `createEventBus`, `createPlatformRuntime` and the host's event stream passes
  the error to the page's `reportError` instead of `console.error` (policy § 7.14 (3)). The browser
  still shows it in the console, and the page's `error` listeners now get it too.
- Updated dependencies [3524bd3]
  - @fundusstack/core@0.5.1

## 0.15.0

No changes in this release.

## 0.14.0

### Patch Changes

- fc800d3: The development host shows the problem of a defective module once. It showed it twice, as the error of the registration and as a problem of the registry.

## 0.13.0

No changes in this release.

## 0.12.0

No changes in this release.

## 0.11.0

### Minor Changes

- 83b3c85: Breaking: the deprecated `./routes` API is removed, since every module exposes only `./module` and the host loads
  nothing else.

  - `defineRoutes`, `ModuleRoutes`, `CreateModuleRoutes`, `PLATFORM_SLOTS` and `PlatformSlot` are gone. Pages are the
    value of a `platformRoutes` plugin (`ICreateModuleRoutes`); home widgets are plugins of `platformHomeWidgets`.
  - `createModuleRoute`, `CreateModuleRouteInput` and `isModuleRoutes` are gone from `/host`. The host mounts a module's
    pages with `createModulePagesRoute`.

## 0.10.1

No changes in this release.

## 0.10.0

### Patch Changes

- Updated dependencies [cb1fdad]
  - @fundusstack/core@0.5.0

## 0.9.1

### Patch Changes

- Updated dependencies [f970adb]
  - @fundusstack/core@0.4.0

## 0.9.0

### Minor Changes

- 7c99340: `createPlatform` of `/host` also takes the permissions as an object with `has`, which the platform object asks on
  every check, so it follows a change of the user's permissions; a list is still copied. `/host` exports
  `SDK_VERSION`, the version of the platform the host runs, for `createPluginRegistry({ platformVersion })`.

## 0.8.0

### Minor Changes

- 3b343bb: `/testing` exports `uncoveredRoutes(router, paths)`, the pages of the router of `createModulePagesRouter` that no story opens. The README starts with a guide for developers of a module of their own: install, configuration, pages, `pnpm dev`, stories and the build.

## 0.7.0

### Minor Changes

- 23c8bda: Add the entry `@fundusstack/module-sdk/build` with `defineModuleConfig({ slug, module })`, the Rsbuild preset of every module, and `SHARED_SINGLETONS`. The preset fixes the remote name `fundus_<slug>` (customer slugs `x-…` included), the single exposed file `./module`, the entry `mf-manifest.json`, the strict shared singletons without a copy in the module, a content hash in every file name except the entry, file addresses relative to the entry (`publicPath` `auto`), so the same build loads behind the module proxy and from `http://localhost:<port>`, and CORS headers (`GET`, `HEAD`) on the development server only, for the origins in `hostOrigins`. It sets the field `platform` of the module configuration to `^<major>.<minor>` of the installed module SDK, so nobody writes it by hand; `platform` of `IModule` is optional for that reason, and the host still rejects a module without it. The build fails when a plugin changes the Module Federation options (a second exposed file among them), a shared singleton is bundled, a file other than the entry has no content hash, or the emitted `mf-manifest.json` does not match.

  The module SDK is now released in one version with `@fundusstack/service-platform` (a `fixed` group of Changesets), so the version of the installed module SDK is the version of the platform a module is built for.

- 20284e6: `pnpm dev` of a module starts the development host.

  - `defineModuleConfig` starts it with the development server, on port 3000 or `devHost.port`; `devHost.proxy` forwards requests of `platform.fetch`, and `devHost: false` starts none. It loads the module through Module Federation from its development server, checks it as the host does, and shows its pages, navigation and plugins, with the permissions, language and theme of the test user to choose.
  - `/testing` exports `DevHost` and `mountDevHost`, the page of the development host; `react-dom` is an optional peer dependency for it.
  - The development server builds without React Refresh: a module has no HMR, and the calls of React Refresh failed in every host page.
  - `ITestPlatform.register` takes the export of a module unchecked, like the host's registry.

- 813e6f5: Add the event bus and the new platform object (breaking).

  - Events: `defineEvent` (`direction` `emitted` or `accepted`), `serverEvent<Data>(type)`, `usePublish`, `useEvent` and `on` for the `listeners` of `defineModule`. `publish` returns an `IResult` and refuses an emitted event of another module and a server event with `forbidden`. Browser events never leave the tab; there is no replay and no answer, and a failing handler affects nobody else. Server events arrive in the small envelope `id`, `type`, `tenantId`, `occurredAt`, `data` and optional `audience`, with types `<slug>.<resource>.<event>`.
  - The host creates one `createPlatformRuntime({ server: createEventStream(…), language, theme })` per page and renders `PlatformRuntimeProvider` with it; `createPluginRegistry({ bus })` runs the listeners of enabled modules, which load their handler on the first event and get the payload and the platform object. `createEventBus` and `createPreferencesStore` are exported on their own.
  - The platform object has `module` (`slug`, `name`, `version`) instead of `product`, and no `i18n` and no `useEvents` any more. `useLanguage()` and `useTheme()` return the language and the theme (`light` or `dark`) and update when they change. A module brings and loads its own translations: `ModuleTranslations`, `TranslationResource`, `TranslationSource`, `createModuleI18n`, `PlatformI18n` and the `translations` of `defineRoutes` are removed, and `i18next` is no dependency any more.
  - `createPlatform` is synchronous and takes `module` instead of `product`, `translations` and `events`.
  - `createTestPlatform` takes `module` and `theme` instead of `product` and `translations`, and returns `runtime`, `publish`, `setLanguage`, `setTheme` and `errors`; `TestPlatformProvider` takes that test platform as `platform`. Without a `fetch` handler, requests of the test platform go to the global `fetch` (MSW).
  - `PlatformEventHandler` moved to `/host`, typed with the small envelope.

- 1e11b70: `/testing` is a fake platform for the new API, with story helpers (breaking).

  - `createTestPlatform` keeps a registry of plugins with the checks of the host: `register(module)` checks a module configuration and registers its plugins and listeners; a configuration from its source, without `platform`, gets the range the build preset would set. `platformVersion` (the module SDK's by default) and `extensionPoints` (offered as if their owner were registered) are new arguments; `registry` and `platformOf(slug)` are new members.
  - The permissions can change: `setPermissions` runs `isEnabled` of every module and plugin again, every platform object answers with the new permissions, and `TestPlatformProvider` renders its children anew. `permissions` and `subscribe` read them.
  - The test observes the bus: `published` lists every delivered browser event with its publisher; `publish` takes an optional publisher.
  - `TestPlatformProvider` also gives `usePlugin` the plugins of the registered modules.
  - `ModuleRouteStory` renders a page of a module configuration below `/<slug>`, `createModulePagesRouter` returns its router for tests, and `PluginStory` renders one plugin of a module configuration for a `component` extension point.
  - The types are renamed: `ICreateTestPlatformArgs` (was `CreateTestPlatformOptions`), `ITestPlatform` (was `TestPlatform`), `ITestEvent` (was `TestEvent`) and `ITestPlatformProviderProps` (was `TestPlatformProviderProps`).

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
- Updated dependencies [a3ce32a]
- Updated dependencies [1dcf6ff]
- Updated dependencies [f1aff68]
- Updated dependencies [e1d70d0]
- Updated dependencies [bef1074]
- Updated dependencies [1ae137e]
  - @fundusstack/core@0.3.0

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
