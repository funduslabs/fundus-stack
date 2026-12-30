# @fundusstack/module-sdk

The module contract of the Fundus host `app-platform` and every module
`module-<slug>`.
A module talks to the platform only through this package. It is a strict
singleton: the host provides it, modules never bundle a copy
(`@fundusstack/module-sdk/build`).

| Import path                                                      | Contents                                                                                     |
| ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `@fundusstack/module-sdk`                                        | The module contract: `defineModule`, extension points, events, `usePlatform`                 |
| `@fundusstack/module-sdk/components`                             | The components of the design system ([Components](#components-and-styles))                   |
| `@fundusstack/module-sdk/styles/styles.css`, `/styles/theme.css` | Its stylesheet, or its tokens for Tailwind ([Setup](#setup))                                 |
| `@fundusstack/module-sdk/host`                                   | The host side of the contract ([The host](#the-host))                                        |
| `@fundusstack/module-sdk/build`                                  | The Rsbuild preset of a module, in Node.js ([The build of a module](#the-build-of-a-module)) |
| `@fundusstack/module-sdk/fakes`                                  | A fake platform and story helpers ([Tests and stories](#tests-and-stories))                  |
| `@fundusstack/module-sdk/storybook`, `/vitest`, `/playwright`    | The setup of each tool, in Node.js                                                           |

Modules share two of these paths with the host, the root and `/components`, so there is one platform, one toaster and one
theme on the page.

## Getting started: a module of your own

Everything a module needs is in this package; no repository of the
platform and no tenant is needed to develop one. A customer module's slug
starts with `x-`.

The packages are public on npm, so installing them needs no token:

```bash
pnpm add @fundusstack/module-sdk react @tanstack/react-router @tanstack/react-query
pnpm add -D @rsbuild/core react-dom typescript
```

```ts
// rsbuild.config.ts
import { defineModuleConfig } from "@fundusstack/module-sdk/build";

export default defineModuleConfig({ slug: "x-invoices", module: "./src/module.ts" });
```

```ts
// src/module.ts
import { defineModule, definePlugin, platformNavigationItems, platformRoutes } from "@fundusstack/module-sdk";

export default defineModule({
  slug: "x-invoices",
  version: "0.1.0",
  isEnabled: ({ permissions }) => permissions.has("x-invoices.use"),
  plugins: [
    definePlugin(platformRoutes, { load: () => import("./routes.tsx").then((file) => file.routes) }),
    definePlugin(platformNavigationItems, {
      meta: { label: { en: "Invoices", de: "Rechnungen" }, icon: "receipt", path: "/invoices" },
    }),
  ],
});
```

```tsx
// src/routes.tsx
import { type ICreateModuleRoutes, usePlatform } from "@fundusstack/module-sdk";
import { createRoute } from "@tanstack/react-router";

function Invoices() {
  return <h1>{`Invoices of ${usePlatform().principal.displayName}`}</h1>;
}

export const routes: ICreateModuleRoutes = (parentRoute) => [
  createRoute({ getParentRoute: () => parentRoute, path: "invoices", component: Invoices }),
];
```

1. `rsbuild dev` (as the script `dev`: `pnpm dev`) starts the module and its
   development host on `http://localhost:3000/`: grant the test user
   `x-invoices.use` and open `/x-invoices/invoices`
   ([`pnpm dev`](#pnpm-dev-the-development-host)).
2. Give every page and every plugin that renders a component a story with
   `ModuleRouteStory` or `PluginStory`, and keep it so with
   `uncoveredRoutes` ([Tests and stories](#tests-and-stories)).
3. `rsbuild build` writes `dist/` with `mf-manifest.json`, the build the
   platform loads ([The build of a module](#the-build-of-a-module)).

`@fundusstack/module-sdk` (modules and the host):

| Export                                                                                                                                                                                                                                                                                                                       | Purpose                                                                                                                                                                                                                                                                                                                                        |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `defineModule(module)`, `IModule`, `IModuleListener`                                                                                                                                                                                                                                                                         | The module configuration, the default export of a module's `./module`                                                                                                                                                                                                                                                                          |
| `defineExtensionPoint(definition)`, `IExtensionPoint`, `IExtensionPointKind`                                                                                                                                                                                                                                                 | An extension point of kind `component`, `value` or `meta`                                                                                                                                                                                                                                                                                      |
| `definePlugin(extensionPoint, plugin)`, `IPlugin`, `IPluginInput`                                                                                                                                                                                                                                                            | A plugin, typed from its extension point                                                                                                                                                                                                                                                                                                       |
| `usePlugin(extensionPoint)`, `IUsedPlugin`, `IUsePluginResult`, `IPluginModule`                                                                                                                                                                                                                                              | The enabled plugins of an extension point                                                                                                                                                                                                                                                                                                      |
| `localizedText`, `type<T>()`, `IType`, `IStandardSchema`                                                                                                                                                                                                                                                                     | Helpers of extension points: a text in every language, a type for TypeScript only, the Standard Schema type                                                                                                                                                                                                                                    |
| `platformRoutes`, `platformNavigationItems`, `platformCommands`, `platformHomeWidgets`, `platformOrganizationPages`, `platformOrganizationSettingsSections`, `platformUrlSources`, `platformTours`, `platformSupport`, `platformUsageReceivers`, `platformSignInQuestions`, `platformAccountSections`, `ICreateModuleRoutes` | The extension points of the host                                                                                                                                                                                                                                                                                                               |
| `IIsEnabled`, `IIsEnabledContext`, `IMetaInputOf`, `IMetaOutputOf`, `IPropsOf`, `IValueOf`                                                                                                                                                                                                                                   | Types of `isEnabled` and of extension points                                                                                                                                                                                                                                                                                                   |
| `usePlatform()`                                                                                                                                                                                                                                                                                                              | The platform object in components                                                                                                                                                                                                                                                                                                              |
| `defineEvent(definition)`, `serverEvent<Data>(type)`, `on(event, load)`, `IEvent`, `IEventDirection`, `IServerEvent`, `IServerEventEnvelope`, `IBusEvent`, `IPayloadOf`, `IListenerHandler`                                                                                                                                  | Events: a browser event, an event type of the realtime channel, a listener of a module                                                                                                                                                                                                                                                         |
| `usePublish()`, `useEvent(event, handler)`, `IPublish`, `IEventHandler`                                                                                                                                                                                                                                                      | Publish browser events as the calling module; receive events while mounted                                                                                                                                                                                                                                                                     |
| `useLanguage()`, `useTheme()`, `ITheme`                                                                                                                                                                                                                                                                                      | The language and theme of the user, updated when they change                                                                                                                                                                                                                                                                                   |
| `useFeature(name)`, `IFeature`                                                                                                                                                                                                                                                                                               | Whether a feature that is off in demos is available: `on`, `off` with the `contactUrl` for `FeatureOffInDemo` of `@fundusstack/module-sdk/components`, or `unknown`, see [the guide](../../.docs/demo-features.md); `off` also has `onContact` for `FeatureOffInDemo`, which reports a click on "Talk to Us" if the installation wants to know |
| `useRequestedAction(action, onRequest)`                                                                                                                                                                                                                                                                                      | Answers a command of the command menu (`?action=<action>`) once                                                                                                                                                                                                                                                                                |
| `SecretField`, `ISecretFieldProps`                                                                                                                                                                                                                                                                                           | The field for a reference to a secret of the platform, see [The secret field](#the-secret-field)                                                                                                                                                                                                                                               |
| `SupportButton`, `ISupportButtonProps`, `useSupport()`, `ISupport`, `ISupportRequest`, `ISupportPluginProps`                                                                                                                                                                                                                 | The button to the help of the installation, and the types of a plugin that provides it, see [Support](#support)                                                                                                                                                                                                                                |
| `useUsageFlow(args)`, `useUsage()`, `IUsageFlow`, `IUseUsageFlowArgs`, `IUsage`, `IUsageAction`, `IUsageReceiver`, `IConnectUsageReceiver`, `IUsageEvent`, `IUsagePage`                                                                                                                                                      | Reports flows and errors, and the types of a plugin that receives them, see [Usage events](#usage-events)                                                                                                                                                                                                                                      |
| `SignInQuestion`, `ISignInQuestionProps`                                                                                                                                                                                                                                                                                     | A question to the person who signed in, see [Questions after the sign-in](#questions-after-the-sign-in)                                                                                                                                                                                                                                        |
| `createFixedText(read)`, `IFixedText`, `IReadTemplate`, `NeverRecord`, `INeverRecordProps`, `NEVER_RECORDED_PAGE`, `RECORDING_SELECTORS`                                                                                                                                                                                     | What a recording of the screen may show, see [Marks for recordings](#marks-for-recordings)                                                                                                                                                                                                                                                     |
| `UrlField`, `IUrlFieldProps`, `useUrlSource(url)`, `IUrlSourceSummary`                                                                                                                                                                                                                                                       | The field for the URL of a customer's system, see [The URL field](#the-url-field)                                                                                                                                                                                                                                                              |
| `ILoadUrlSource`, `ILoadUrlSourceArgs`, `IUrlSourceContent`                                                                                                                                                                                                                                                                  | Types of a plugin of `platformUrlSources`                                                                                                                                                                                                                                                                                                      |
| `SUPPORTED_LANGUAGES`, `isLanguage`, `Language`                                                                                                                                                                                                                                                                              | `en` and `de`                                                                                                                                                                                                                                                                                                                                  |
| `ModuleRouterContext`, `ModuleParentRoute`                                                                                                                                                                                                                                                                                   | `context.platform` and `context.queryClient` in loaders; the route the pages get                                                                                                                                                                                                                                                               |
| `Platform`, `PlatformPrincipal`, `PlatformTenant`, `PlatformModule`, `PlatformPermissions`, `PlatformFetch`, `PlatformNotifications`, `PlatformToast`, `ToastTone`                                                                                                                                                           | Types of the platform object                                                                                                                                                                                                                                                                                                                   |

`@fundusstack/module-sdk/host` (only the host `app-platform`):

| Export                                                                                                                                                                                | Purpose                                                                                                                          |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `createPluginRegistry(args)`, `ICreatePluginRegistryArgs`, `IPluginRegistry`, `IPluginRegistryContext`, `IRegisterModuleArgs`, `IPluginSource`, `IResolvedPlugin`, `IPluginFallbacks` | Checks modules, keeps their plugins and runs `isEnabled` again                                                                   |
| `IPluginProblem`, `IPluginProblemKind`                                                                                                                                                | The result of a failed check, with its reason                                                                                    |
| `PluginRegistryProvider`, `IPluginRegistryProviderProps`                                                                                                                              | Gives `usePlugin` the registry                                                                                                   |
| `PLATFORM_EXTENSION_POINTS`                                                                                                                                                           | The extension points of the host, the default of the registry                                                                    |
| `SDK_VERSION`                                                                                                                                                                         | The version of this SDK: the platform version of the host                                                                        |
| `createModulePagesRoute(args)`, `ICreateModulePagesRouteArgs`                                                                                                                         | The `/<slug>` route with the pages of a module                                                                                   |
| `createPlatform`, `CreatePlatformInput`                                                                                                                                               | The platform object of one module, with copied or live permissions                                                               |
| `createPlatformRuntime`, `ICreatePlatformRuntimeArgs`, `IPlatformRuntime`, `PlatformRuntimeProvider`, `IPlatformRuntimeProviderProps`                                                 | The event bus, language and theme every module of the page shares                                                                |
| `useSupportTarget()`, `ISupportTarget`, `ISupportStore`, `limitedSupportRequest(request)`, `SUPPORT_PAGE_PATH`                                                                        | What the host needs for its page and dialog with the help                                                                        |
| `connectUsageReceivers(args)`, `IConnectUsageReceiversArgs`, `IUsageStore`, `IUsageRoute`                                                                                             | Gives the plugins of `platform.usage-receivers` the [usage events](#usage-events)                                                |
| `QuestionQueueProvider`, `IQuestionQueueProviderProps`, `useQuestionTurn(args?)`                                                                                                      | Shows the [questions after the sign-in](#questions-after-the-sign-in) one after the other; a question of the host can come first |
| `hasRecordingMarks(module)`                                                                                                                                                           | Whether a module says that it sets the [marks for recordings](#marks-for-recordings); never for one of a customer                |
| `usePlatformRuntime()`                                                                                                                                                                | What the page shares with its modules, such as the demo mode                                                                     |
| `createEventBus`, `ICreateEventBusArgs`, `IEventBus`, `IListenArgs`, `IServerEventSource`                                                                                             | The event bus on its own                                                                                                         |
| `createPreferencesStore`, `IPreferences`, `IPreferencesStore`                                                                                                                         | The language and theme on their own                                                                                              |
| `createEventStream`, `CreateEventStreamOptions`, `PlatformEventStream`, `PlatformEventHandler`                                                                                        | The realtime channel of the page                                                                                                 |
| `createPlatformFetch`, `CreatePlatformFetchOptions`                                                                                                                                   | The `fetch` of a platform object                                                                                                 |
| `isOwnOriginPath`                                                                                                                                                                     | Whether a path stays on the page's own origin (return targets)                                                                   |
| `PlatformProvider`, `PlatformProviderProps`                                                                                                                                           | Gives components their platform object                                                                                           |

`@fundusstack/module-sdk/build` (the build of every module, in Node.js):

| Export                                                                            | Purpose                                                                                                             |
| --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `defineModuleConfig(args, config?)`, `IDefineModuleConfigArgs`, `IDevHostOptions` | The Rsbuild configuration of a module and its development host, see [The build of a module](#the-build-of-a-module) |
| `SHARED_SINGLETONS`, `ISharedSingletonPackage`                                    | The strict singletons and the import paths shared with them                                                         |

`@fundusstack/module-sdk/fakes` (tests and stories of every module):

| Export                                                                                                                                 | Purpose                                                                                               |
| -------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `createTestPlatform(args)`, `ICreateTestPlatformArgs`, `ITestPlatform`, `ITestEvent`, `ITestPublishedEvent`, `ITestModuleRegistration` | A fake platform: user, tenant, changing permissions, event bus, plugins, recorded toasts and requests |
| `createFakeUsageReceiver()`, `IFakeUsageReceiver`                                                                                      | A receiver that keeps the [usage events](#usage-events)                                               |
| `TestPlatformProvider`, `ITestPlatformProviderProps`                                                                                   | Renders module components without the host                                                            |
| `ModuleRouteStory`, `createModulePagesRouter(args)`, `ICreateModulePagesRouterArgs`, `IModulePagesRouter`                              | A page of a module configuration below `/<slug>`, as a story or a router for tests                    |
| `uncoveredRoutes(router, paths)`                                                                                                       | The pages of a router that no story opens: `[]` once every page has a story                           |
| `PluginStory`, `IPluginStoryProps`                                                                                                     | One plugin of a module configuration for a `component` extension point                                |
| `DevHost`, `mountDevHost(element, props)`, `IDevHostProps`                                                                             | The development host of `pnpm dev`, see [`pnpm dev`](#pnpm-dev-the-development-host)                  |
| `mockApiLoader`, `IMockApiLoaderContext`                                                                                               | Storybook loader: answers the story's requests with `parameters.mockApi.handlers`                     |
| `handlersOf`, `IMockApiParameter`, `IMockApiHandlers`, `IMockApi`                                                                      | The handlers of a story as one list; the parameter's types                                            |

`@fundusstack/module-sdk/storybook` (`.storybook/main.ts`, in Node.js):

| Export                                       | Purpose                                                                             |
| -------------------------------------------- | ----------------------------------------------------------------------------------- |
| `mockServiceWorker()`, `MOCK_SERVICE_WORKER` | Vite plugin: serves MSW's worker in `storybook dev`, writes it in `storybook build` |

`@fundusstack/module-sdk/vitest` (a Vitest setup file):

| Export           | Purpose                                                                            |
| ---------------- | ---------------------------------------------------------------------------------- |
| `setupMockApi()` | MSW's server for `mockApiLoader`; a request below `/api/` no handler answers fails |

`@fundusstack/module-sdk/playwright` (module tests, in Node.js):

| Export                                                                        | Purpose                                                                                                    |
| ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `defineModuleTestConfig(args)`, `IDefineModuleTestConfigArgs`, `MODULE_TESTS` | Playwright config: `test/**/*.spec.ts` in Chromium against the built Storybook                             |
| `test`, `expect`, `openStory(page, id)`                                       | A module test: open a story; errors and unmocked requests fail                                             |
| `expectAccessible(page, options)`, `IExpectAccessibleOptions`                 | Check the open story with axe-core for WCAG 2.2 AA                                                         |
| `expectRecordingMarks(page, args)`, `IExpectRecordingMarksArgs`               | Check that a recording leaves only fixed texts readable, see [Marks for recordings](#marks-for-recordings) |
| `updateStoryArgs(page, args)`, `storyArgCalls(page, name)`                    | Rerender the open story with new args; read the calls of an arg of `fn()`                                  |

`msw`, `vite`, `vitest`, `playwright` and `axe-core` are optional peer
dependencies: install the ones of the entries you use. A module that
installs none of them still builds, its development host of `pnpm dev`
included.

See [Tests and stories](#tests-and-stories).

## A module's `./module`

A module exposes one object, the result of `defineModule`. Everything it
adds, its pages and navigation items included, is a plugin of an extension
point. The file imports only the module SDK and contracts packages and has
no side effect: everything expensive is behind a `load` function.

```ts
// apps/module-gateway/src/module.ts
import {
  defineModule,
  definePlugin,
  on,
  platformNavigationItems,
  platformRoutes,
} from "@fundusstack/module-sdk";
import { handoffOpened } from "@fundusstack/handoff-contracts";
import { serverTabs } from "@fundusstack/gateway-sdk/extension-points";

export default defineModule({
  slug: "gateway",
  version: "1.4.0",
  isEnabled: ({ permissions }) => permissions.has("gateway.use"),
  extensionPoints: [serverTabs],
  plugins: [
    definePlugin(platformRoutes, {
      load: () => import("./routes/moduleRoutes.ts").then((file) => file.moduleRoutes),
    }),
    definePlugin(platformNavigationItems, {
      order: 10,
      isEnabled: ({ permissions }) => permissions.has("gateway.approve_servers"),
      meta: { label: { en: "Approvals", de: "Freigaben" }, icon: "check", path: "/approvals" },
    }),
  ],
  listeners: [on(handoffOpened, () => import("./listeners/showHandoff.ts").then((file) => file.showHandoff))],
});
```

- `platform`, the semver range of the platform the module supports, is set
  by the build preset from the installed module SDK and never written by
  hand. The host rejects a module without it.
- `isEnabled` of the module and of every plugin is synchronous, gets
  `{ principal, tenant, permissions }`, runs again when the permissions
  change and only hides the user interface. `false` is normal; an exception
  makes the module defective.
- `hasRecordingMarks: true` says that the module sets the
  [marks for recordings](#marks-for-recordings). Without it, nothing of the
  module is ever recorded.
- `listeners` takes the listeners of `on`: they receive their event from
  startup on, also while none of the module's pages is open (see
  [Events](#events)).

### Extension points and plugins

```ts
// packages/gateway-sdk/src/modules/extensionPoints/extensionPoints/serverTabs.ts
import { defineExtensionPoint, localizedText, type } from "@fundusstack/module-sdk";
import { z } from "zod";

export const serverTabs = defineExtensionPoint({
  id: "gateway.server.tabs", // starts with the slug of the owner
  version: 1, // raised by every breaking change
  kind: "component", // or "value" (load returns a value) or "meta" (only meta)
  isMultiple: true, // or exactly one plugin
  description: "Tabs on the page of an MCP server.",
  meta: z.object({ label: localizedText }), // any Standard Schema
  props: type<{ serverId: string }>(), // `value: type<T>()` for kind "value"
});

// In another module: typed from the extension point.
definePlugin(serverTabs, {
  meta: { label: { en: "Costs", de: "Kosten" } },
  order: 20,
  isEnabled: ({ permissions }) => permissions.has("x-costs.view"),
  load: () => import("./components/CostsTab.tsx").then((file) => file.CostsTab),
});

// In the owner: a list for isMultiple, otherwise one plugin or undefined.
function ServerPage({ serverId }: { serverId: string }) {
  const tabs = usePlugin(serverTabs);
  return tabs.map(({ key, Component }) => <Component key={key} serverId={serverId} />);
}
```

`usePlugin` returns the enabled plugins of enabled modules with `key`,
`module` (`slug`, `name`) and the validated `meta`, sorted by `order`
(default `0`), then by the registration order of their modules, then by
their position in the configuration, and updates when that changes. A
`component` plugin has `Component`, which loads lazily and renders in a
loading state, an error boundary and the platform context of its module; a
`value` plugin has `load()`, whose rejection the caller handles. An
extension point for exactly one plugin uses the first enabled plugin in
registration order.

The extension points of the host:

| Export                                 | Id                                        | Kind        | A plugin provides                                                                                                                                      |
| -------------------------------------- | ----------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `platformRoutes`                       | `platform.routes`                         | `value`     | `load` with `(parentRoute) => routes`, mounted below `/<slug>`                                                                                         |
| `platformNavigationItems`              | `platform.navigation.items`               | `meta`      | `{ label, icon, path }`, `path` relative to `/<slug>`                                                                                                  |
| `platformCommands`                     | `platform.command-menu.commands`          | `meta`      | `{ label, icon, path, action?, keywords? }` for the command menu                                                                                       |
| `platformHomeWidgets`                  | `platform.home.widgets`                   | `component` | `load` with a card on the home page, without props                                                                                                     |
| `platformOrganizationPages`            | `platform.organization.pages`             | `component` | `{ label, icon, path, count? }` and `load` with a page at `/organization<path>`, which gets `IOrganizationPageProps`                                   |
| `platformOrganizationSettingsSections` | `platform.organization-settings.sections` | `component` | `{ title, description? }` and `load` with a section of the product settings, without props                                                             |
| `platformUrlSources`                   | `platform.url-sources`                    | `value`     | `{ title, isClientCertificateRequired? }` and `load` with a function that loads addresses, see [The URL field](#the-url-field)                         |
| `platformTours`                        | `platform.tours`                          | `meta`      | `{ title, description, path, action? }` of a guided tour, see [Tours](#tours)                                                                          |
| `platformSupport`                      | `platform.support`                        | `component` | `load` with the help of the installation, which gets `ISupportPluginProps`; the first module wins, see [Support](#support)                             |
| `platformUsageReceivers`               | `platform.usage-receivers`                | `value`     | `load` with an `IUsageReceiver` or an `IConnectUsageReceiver`, see [Usage events](#usage-events)                                                       |
| `platformSignInQuestions`              | `platform.sign-in-questions`              | `component` | `load` with a component that renders a `SignInQuestion` while it has something to ask, see [Questions after the sign-in](#questions-after-the-sign-in) |
| `platformAccountSections`              | `platform.account.sections`               | `component` | `{ title, description? }` and `load` with a section of the area "Profile" of the account (`?account=profile`), without props                           |

The pages of `platformRoutes` are created below the route the host passes:

```ts
// apps/module-gateway/src/routes/moduleRoutes.ts
export const moduleRoutes: ICreateModuleRoutes = (parentRoute) => [
  createRoute({
    getParentRoute: () => parentRoute,
    path: "servers",
    // Hooks are not available here: loaders get the platform from the context.
    loader: ({ context }) => context.queryClient.ensureQueryData(serversQuery(context.platform)),
    component: lazyRouteComponent(() => import("../components/ServerList.tsx")),
  }),
];
```

Every returned route MUST be a child of `parentRoute`, at any depth: no root
route, nothing outside `/<slug>`. The host refuses anything else.
`ModuleParentRoute` types the context (`context.platform`), not the path:
navigate with relative paths or the route objects.

## The build of a module

```ts
// apps/module-gateway/rsbuild.config.ts
import { defineModuleConfig } from "@fundusstack/module-sdk/build";

export default defineModuleConfig({ slug: "gateway", module: "./src/module.ts" });
```

`@rsbuild/core` is an optional peer dependency: only the build of a module
needs it. The preset fixes what every module has in common:

| Setting     | Value                                                                                                                                       |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Remote name | `fundus_<slug>` with `-` replaced by `_` (`fundus_gateway`, `fundus_x_invoices`); `platform` is reserved                                    |
| Exposes     | Only `./module`: the file of `module`, with the field `platform` set                                                                        |
| Entry       | `mf-manifest.json` at the root of `dist/`, the only file without a content hash; no HTML page, entries of `config` are replaced             |
| File names  | A content hash in every other file name, the remote entry included, in every mode; the statistics of Module Federation are dropped          |
| Addresses   | Relative to the entry (`assetPrefix` `auto`), so one build loads behind the module proxy and from `http://localhost:<port>`                 |
| `platform`  | `^<major>.<minor>` of the installed `@fundusstack/module-sdk`, which is released in one version with the platform                           |
| Shared      | Every installed singleton with `singleton`, `strictVersion`, `import: false` and `requiredVersion` `^` the installed version                |
| Types       | No federated type generation: types stop at the module boundary                                                                             |
| Dev server  | Port 3001 or `port`, `strictPort`, no HMR, live reload or React Refresh; CORS headers (`GET`, `HEAD`) only for the origins in `hostOrigins` |
| Dev host    | Started with the dev server on port 3000 or `devHost.port`, see [`pnpm dev`](#pnpm-dev-the-development-host); `devHost: false` starts none  |

`config` is merged into the result (aliases, `source.define`, further
plugins). The preset applies its fixed settings again in late config hooks
(`order: "post"`, globally and per environment), and the build fails when

- the final Rspack config has another federation, container or sharing
  plugin than the preset's, or the preset's plugin runs with other options,
  for example a second exposed file;
- an emitted chunk contains a module of a shared singleton, also inside a
  concatenated module, identified by the `name` of the nearest
  `package.json` above its real path; a copy that tree shaking removed does
  not count;
- a file other than the entry has no content hash in its name; or
- the emitted `mf-manifest.json` has another name, exposes anything but
  `./module`, has absolute addresses, or shares something else or in
  another version.

`hostOrigins` lists the origins of the host pages that load the module from
its development server as a local module (`https://acme.fundus.example`).
Without it the development server sends no CORS headers; the preview server
and the build never do.

### `pnpm dev`: the development host

A module runs without a tenant, a platform or a sign-in: `rsbuild dev`
(the module's `pnpm dev`) also starts the development host, a small host
page on `http://localhost:3000/`.

```ts
// rsbuild.config.ts
export default defineModuleConfig({
  slug: "x-invoices",
  module: "./src/module.ts",
  devHost: { port: 3100, proxy: { "/api/": "http://localhost:4000" } }, // both optional
});
```

- It loads the module from its development server through Module
  Federation, as `app-platform` does: the module's `mf-manifest.json` on the
  host's own origin below `/_module/`, the shared singletons provided by the
  host in the versions the module installed. The module therefore needs
  `react-dom`, `@tanstack/react-router` and `@tanstack/react-query`
  installed, `react-dom` as a development dependency is enough.
- It checks the module configuration with the checks of the host
  ([The host](#the-host)) and shows every problem, renders the module's pages
  below `/<slug>` in the address bar, its navigation items, and its plugins
  for the command menu, the home page and the extension points of other
  modules (a `component` plugin with props entered as JSON).
- The developer sets the permissions of the test user, the language and the
  theme (`data-theme` and `color-scheme` on `<html>`); they are kept across
  reloads. The host's own texts follow the language, through i18next
  resources in `src/locales/<language>/devHost.json`. A change of permissions runs `isEnabled` again and renders the
  pages anew.
- There is no HMR: reload the page after a change.
- `platform.fetch` sends requests to the host's origin; `devHost.proxy`
  (Rsbuild's `server.proxy`) forwards them, for example `/api/` to a
  platform or a mock server.

## Events

One API for two sources: browser events of the host and the modules, and
the read-only server events of the realtime channel.

```ts
// packages/handoff-contracts/src/events/handoffOpened.ts
export const handoffOpened = defineEvent({
  id: "handoff.opened", // starts with the slug of the owner, `platform` for the host
  direction: "emitted", // only the owner publishes it; "accepted": everyone does
  description: "The user opened a handoff.",
  payload: type<{ handoffId: string }>(),
});

// An event type of the realtime channel: received, never published.
export const userDeleted = serverEvent<{ userId: string }>("platform.user.deleted");
```

```tsx
function HandoffButton({ handoffId }: { handoffId: string }) {
  const publish = usePublish();
  // An IResult: `forbidden` for an emitted event of another module or a server event.
  return <button onClick={() => publish(handoffOpenRequested, { handoffId })}>Open</button>;
}

function ServerList() {
  useEvent(handoffOpened, ({ handoffId }) => highlight(handoffId)); // while mounted
  useEvent(userDeleted, ({ data, occurredAt }) => void refetch()); // the envelope of a server event
}

// In the module configuration: from startup on, the handler loaded on the first event.
on(handoffOpened, () => import("./listeners/showHandoff.ts").then((file) => file.showHandoff));
// listeners/showHandoff.ts
export const showHandoff: IListenerHandler<{ handoffId: string }> = async ({ handoffId }, platform) => {};
```

- Browser events never leave the tab: they reach no service and no other
  tab. There is no replay and no answer; whoever needs an answer uses an
  extension point with a function.
- A handler that throws or rejects affects nobody else; the host logs it.
- Server events come in the small envelope `id`, `type`, `tenantId`,
  `occurredAt`, `data` and optional `audience`, only of the page's tenant,
  and their type is `<slug>.<resource>.<event>`. The channel may lose
  events: refetch through the API.
- A listener runs only while its module is enabled for the user.

## The platform object

```tsx
import { useLanguage, usePlatform, useTheme } from "@fundusstack/module-sdk";
import { moduleFetch, createPlatformClient } from "@fundusstack/platform-sdk";

const TITLES = { en: "Servers", de: "Server" } as const; // a module brings its own translations

function ServerList() {
  const { permissions, fetch, notifications } = usePlatform();
  const language = useLanguage(); // renders again when the user changes it
  const theme = useTheme(); // "light" or "dark", likewise
  // …
  return permissions.has("gateway.approve_servers") ? <ApproveButton /> : null;
}

// SDKs take the platform's fetch as their transport.
const client = createPlatformClient({ platformUrl: location.origin, transport: moduleFetch(platform.fetch) });
```

| Member          | What it is                                                                                                                                                      |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `principal`     | `{ id, type, displayName }` of the signed-in user; no email address or token                                                                                    |
| `tenant`        | `{ id, name }`                                                                                                                                                  |
| `module`        | `{ slug, name, version }` of the calling module                                                                                                                 |
| `permissions`   | `has(permission)` for tenant-wide permissions (`gateway.approve_servers`); hiding only, the service enforces                                                    |
| `fetch`         | Relative paths of the tenant origin only, session cookie and `traceparent`, no redirects, no `Authorization` or `Cookie` header; errors thrown as `FundusError` |
| `notifications` | `toast({ title, description?, tone? })`, tones `neutral`, `info`, `success`, `warning`, `danger`                                                                |

How a module builds and loads its translations is up to it; the SDK only
tells it the language (`useLanguage`) and the theme (`useTheme`).

`fetch` turns an error answer into `FundusError` with the `code` and `detail`
of the first JSON:API error object, the status, every error object in
`details.errors` and the seconds of `Retry-After` in `details.retryAfter`; an answer without an error document gets the code of its
status and a translated message, a platform it cannot reach `unavailable`
(`503`). `@fundusstack/platform-sdk` passes these errors through unchanged.

### Commands

The host's command menu (⌘K or Ctrl+K) lists the module's navigation and
its commands, its plugins of `platformNavigationItems` and
`platformCommands`. A command opens a page of the module with
`?action=<action>`; the page answers it with `useRequestedAction`, which
calls the function once and removes the parameter from the address:

```tsx
import { useRequestedAction } from "@fundusstack/module-sdk";

function ServersPage() {
  const [creating, setCreating] = useState(false);
  useRequestedAction("create", () => setCreating(true));
  return <CreateServerDialog open={creating} onOpenChange={setCreating} />;
}
```

### Tours

A module offers a guided tour through its own pages with a plugin of `platformTours`:

```ts
definePlugin(platformTours, {
  meta: {
    title: { en: "Tour of the notes", de: "Tour durch die Notizen" },
    description: {
      en: "Write a note, share it and find it again. About five minutes.",
      de: "Schreiben Sie eine Notiz, teilen Sie sie und finden Sie sie wieder. Etwa fünf Minuten.",
    },
    path: "/notebooks",
    action: "start-tour",
  },
});
```

The host offers tours only in demos: it asks the owner once, on the home page, and lists every tour under its `title` in the user
menu and the command menu, for everyone whose `isEnabled` allows it. A start opens `path` with `?action=<action>`, as a command
does, and the page answers it with `useRequestedAction`. Without an `action`, opening the page starts the tour.

Everything after the start belongs to the module:

1. Render the tour in a layout route around the pages it leads through, so it stays from page to page.
2. Keep in the service of the product how far each user got. When a tour is started that was left before, offer to continue or to
   start again.
3. The same start can come again while the tour runs. It must not lose progress or open the tour twice.

Modules MUST NOT read or write cookies, `localStorage`, `sessionStorage`,
IndexedDB or tokens, call `window.fetch`, open connections, register service
workers, change the document outside their outlet or add global CSS.

## The secret field

`SecretField` is the field wherever a product or the host needs a secret of
the platform: it holds a reference `secret://<folder>/<NAME>`, never a value.
It is built from the secret components of `@fundusstack/module-sdk/components` and reads the
platform API with `usePlatform().fetch`.

```tsx
import { SecretField } from "@fundusstack/module-sdk";
import { Field } from "@fundusstack/module-sdk/components";

<Field label={t("token")} required>
  <SecretField value={token} onChange={setToken} suggestedName="GITHUB_TOKEN" defaultFolder="/mcp" />
</Field>;

// Without `onChange` it only displays the secret, e.g. on a detail page.
<SecretField value={server.token} />;
```

| Prop                   | Purpose                                                                                                                                   |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `value`                | The reference, or `null` for none                                                                                                         |
| `onChange`             | Gets the reference of the secret the user chose or created, or `null` when they removed it; without it the field only displays the secret |
| `disabled`, `required` | Cannot be changed; cannot be removed. A `Field` around it sets both                                                                       |
| `suggestedName`        | The name a new secret starts with                                                                                                         |
| `defaultFolder`        | The folder that opens while no secret is chosen; `/` by default                                                                           |

- It shows a chip with the path, the name, the source and, unless the secret
  resolves, its status: missing, source unavailable or no access. While the
  platform has not answered, or cannot, only the path shows. Rights inherit
  down the folders, so a secret is missing for whoever may list its folder or
  one above it, and "no access" for everyone else.
- The chip links to the secret in the host, `/organization/secrets?reference=<reference>`,
  when the secret resolves, so when the user may list it.
- The picker lists only secrets the user may `use` and the folders that lead
  to them. The search goes over every folder of the internal store from two
  characters on; a single character finds the secrets of the open folder.
- Inside a folder that a secret source backs, the picker goes through the
  source level by level, as it answers now (`secret-entries`). What no
  reference can name shows as "Not bindable" and can be neither chosen nor
  opened. When the source does not answer or refuses the platform, the picker
  says so. The search covers the open level of a source, not the whole source.
- "Create New Secret Here" shows only in a folder of the internal store the
  user may also `write` to. The new secret is selected at once. Its value goes to the platform and
  is not kept in the page.
- In a demo, where the platform stores no secrets (`platform.store_secrets`), the explanation and "Talk to Us"
  stand in place of the form of a new secret. Existing ones can still be chosen.
- The last five references a user chose are kept in this browser
  (`localStorage`, per tenant and user) and offered again while the user may
  use them.
- It needs a `QueryClientProvider` and the stylesheet of `@fundusstack/module-sdk/components`,
  which the host provides; a story of its own needs both, and MSW handlers for
  `/api/platform/v1/secrets` and `/api/platform/v1/secret-folders`.

The field creates no binding: the service of the product does when it saves
the object, acting for the user.

## The URL field

`UrlField` is the field wherever a product or the host needs the URL of a
customer's system that the platform calls. People enter a custom URL or choose
an address that another module offers. Its value is always the plain URL, so
the API that stores it knows nothing about sources.

```tsx
import { UrlField, useUrlSource } from "@fundusstack/module-sdk";
import { Field } from "@fundusstack/module-sdk/components";

<Field label={t("url")} error={errors.url} required>
  <UrlField value={url} onChange={setUrl} />
</Field>;

// When another field depends on where the URL leads:
const isCertificateRequired = useUrlSource(url)?.isClientCertificateRequired ?? false;
```

| Prop                   | Purpose                                                                            |
| ---------------------- | ---------------------------------------------------------------------------------- |
| `value`                | The URL, empty for none                                                            |
| `onChange`             | Gets the URL the user typed or chose, empty when they switch to a source           |
| `placeholder`          | Shown in the empty input of a custom URL                                           |
| `disabled`, `required` | Cannot be changed; must be filled in. A `Field` around it sets both                |
| `ref`                  | What the user fills in, the input or the list, to move the focus to an invalid URL |

The addresses come from the plugins of `platformUrlSources`:

```ts
definePlugin(platformUrlSources, {
  meta: { title: { en: "Partner systems", de: "Partnersysteme" }, isClientCertificateRequired: true },
  load: () => import("./services/loadPartners.ts").then((file) => file.loadPartners),
});

// services/loadPartners.ts
export const loadPartners: ILoadUrlSource = async ({ fetch, signal }) => {
  const partners = await readPartners(fetch, signal);
  return {
    addresses: partners.map(({ id, name, url, isEnabled }) => ({
      name,
      url,
      canBeChosen: isEnabled, // otherwise listed, but greyed out
      managePath: `/partners/${id}`, // optional: a path of the host, opened in a new tab
    })),
    baseUrls: ["https://partners.example.com"], // optional
  };
};
```

- Without a source, while the sources load, or when one rejects or answers
  something else than addresses, the field is a plain URL input that keeps its
  value. A source without an address is not offered.
- The field recognises a saved URL again, with or without a trailing slash,
  and opens with its source. The address is read-only there; "Custom URL"
  makes it editable. Every other URL opens as a custom one, also a URL below
  an address, which leads to the same system.
- A saved address with `canBeChosen: false` stays, with a warning that calls
  will fail.
- A URL at or below one of the `baseUrls` that is neither an address nor below
  one belongs to the source: the field says that its target no longer exists.
- `useUrlSource(url)` returns the `title` and `isClientCertificateRequired` of
  the source a URL leads to, `undefined` for any other URL and until the
  sources have loaded.
- It needs a `QueryClientProvider` and the stylesheet of `@fundusstack/module-sdk/components`,
  which the host provides.

## Support

A page that wants to offer help renders `SupportButton` and says what the request is about. How the help is given is none
of its business: the installation decides it.

```tsx
import { SupportButton, useSupport } from "@fundusstack/module-sdk";

<SupportButton subject="Import failed" message={`Import ${id} stopped with "${code}".`} />;
<SupportButton subject="More seats">Talk to Us</SupportButton>;

// For a place that is no button, and for a text that promises help.
const support = useSupport();
if (support.isAvailable) support.open({ subject: "Import failed" });
```

| The installation has                          | The button                                                                                    |
| --------------------------------------------- | --------------------------------------------------------------------------------------------- |
| A module with a plugin of `platform.support`  | Opens the dialog of the host with the plugin; in a new tab the link opens the page `/support` |
| `platform.support.contactUrl`, a mail address | Opens a mail with the subject and the message, unless the address sets its own                |
| `platform.support.contactUrl`, a web page     | Opens the page, e.g. a Teams chat or a ticket form, in a new tab, as it is                    |
| Neither                                       | Renders nothing, and `isAvailable` is `false`                                                 |

A request only fills in the texts: the person reads and sends them. A subject is cut at 200 characters and a message at 2,000.
Put no secret and no personal data into them that the person does not see on the page anyway.

With a module that provides the help, a link in a mail, a document or a notification opens it too, with any address of the console. An
installation with a contact link has neither the page nor the dialog, so inside the console use `SupportButton`:

| Address                                                      | Opens                                                |
| ------------------------------------------------------------ | ---------------------------------------------------- |
| `/support?subject=…&message=…`                               | The help as a page of its own                        |
| `/<any page>?support=open&supportSubject=…&supportMessage=…` | The page with the dialog above it; both are optional |

### Providing the help

A module provides the help with one plugin. The host shows it on the page `/support` and in the dialog, with the heading in
both:

```tsx
definePlugin(platformSupport, {
  load: () => import("./components/Support.tsx").then((file) => file.Support),
});

export function Support({
  variant,
  request,
  onClose,
  path,
  platformVersion,
  failedModules,
}: ISupportPluginProps) {
  // …
}
```

In the dialog (`variant: "dialog"`) the plugin renders a `DialogBody` and, for its buttons, a `DialogFooter`, and calls `onClose`
when it is done. A click beside the dialog does not close it, so nobody loses what they wrote. `path` is the page
the dialog was opened on.

In tests and stories, `createTestPlatform({ supportUrl })` sets the contact link, and
`test.runtime.support.get()` is the request whose dialog is open.

## Questions after the sign-in

A module that has to ask each person something, such as for a consent, has a plugin of `platformSignInQuestions`. The host
renders it on every page of the console, once per page load, and the plugin decides whether to ask: it renders a
`SignInQuestion` while an answer is missing, and `null` otherwise.

```tsx
definePlugin(platformSignInQuestions, {
  load: () => import("./components/NewsQuestion.tsx").then((file) => file.NewsQuestion),
});

export function NewsQuestion() {
  const { data, answer } = useNewsChoice(); // from the service of the module
  if (data?.isAsked !== true) return null; // still loading, failed, or answered
  return (
    <SignInQuestion title={fixed("news.question")}>
      <DialogBody>{fixed("news.text")}</DialogBody>
      <DialogFooter>
        <Button onClick={() => answer("no")}>{fixed("news.no")}</Button>
        <Button onClick={() => answer("yes")}>{fixed("news.yes")}</Button>
      </DialogFooter>
    </SignInQuestion>
  );
}
```

- **The page stays usable.** The question is a dialog in the corner of the window, at the bottom edge of a phone, without a backdrop
  or a focus trap. It covers at most two thirds of the height; a longer `DialogBody` scrolls. Without a button inside, give a long one `tabIndex={0}`, so that a keyboard can scroll it. Put several questions with answers
  of their own into one body.
- **One at a time.** The questions of several modules show one after the other, in the order in which they are ready; modules that
  are ready at the same moment follow the order of the plugins. The next one comes when the plugin stops rendering
  its `SignInQuestion`, or the person closes it.
- **Closing is no answer.** With the button or Escape the question goes until the next page load. Never count it as a yes or a no.
- **Whether to ask** is remembered by the service of the module, since modules never read browser storage. So nobody who answered is asked again
  in another browser.
- **Nobody waits for it.** While the plugin loads or asks its service, nothing shows. Neither does anything after it failed or crashed; the
  error is reported as a [usage event](#usage-events).
- **Keyboard and screen readers.** The question takes the focus when it appears, unless the person is using something else: then
  a screen reader announces its title. It is the first thing the Tab key reaches on the page. After it, the focus returns to where it was.
- Use the [marks for recordings](#marks-for-recordings) for its texts.

What a person decided they change on their own page, with a plugin of `platformAccountSections`:

```tsx
definePlugin(platformAccountSections, {
  meta: { title: { en: "News", de: "Neuigkeiten" } },
  load: () => import("./components/NewsSection.tsx").then((file) => file.NewsSection),
});
```

The section stands in the area "Profile" of the account (`?account=profile` on any page), which every user has and only for themselves. A section that fails says so in its own
place. Settings for the whole organization belong to `platformOrganizationSettingsSections`.

## Usage events

The console can tell a module of the installation how it is used: which pages are viewed, how the important flows end and
which errors the interface had. Without such a module nothing is collected, and every function below does nothing. The
host reports the pages and every plugin and page that crashes; a module adds its own flows. No event says who the person
is, and none has an address, an ID, a query, a title, a text somebody entered or the message of an error.

A form or dialog reports its flow with `useUsageFlow`:

```tsx
import { useUsageFlow } from "@fundusstack/module-sdk";

const flow = useUsageFlow({ flow: "register_server", isOpen });
const create = useMutation({ mutationFn: flow.track(createServer) });
const submit = handleSubmit(
  (values) => create.mutate(values),
  () => flow.fail(),
);
```

- The flow starts when the form opens (without `isOpen`, when it mounts), succeeds when the promise of `track` resolves
  and is cancelled when the form closes before that. When it closes while the change is still sent, the flow waits for the answer.
- A refusal is `flow_failed` with the `code` of the error, `unknown` for an error without one and `validation_failed` for
  `flow.fail()`. The flow goes on after it, so one flow can fail several times.
- Where `track` does not fit, `flow.succeed()` ends the flow. A `SecretCreateForm` tells of a refusal with `onRefused`.
- Give only the flows that say whether the product works for people a name, not every button.

`useUsage()` is for everything else: `reportAction` for an action outside of a form, `reportError` for an error the module
caught itself.

```tsx
const { reportAction, reportError } = useUsage();
reportAction({ name: "flow_started", flow: "approve_server" });
reportError(error); // its name, its code and its stack trace without the message
```

The name of a flow is snake_case and written in the code. TypeScript refuses a `string` that is only known at runtime, and
the SDK drops a name that is not snake_case, so no text of a person gets into an event.

### The events

Every event has a `name`, the `time`, the `version` of the platform and its `properties`:

| Name                               | Properties                                                                |
| ---------------------------------- | ------------------------------------------------------------------------- |
| `page_viewed`                      | `product`, `route`                                                        |
| `flow_started`                     | `product`, `flow`                                                         |
| `flow_succeeded`, `flow_cancelled` | `product`, `flow`, `duration_ms`                                          |
| `flow_failed`                      | `product`, `flow`, `error_code`                                           |
| `interface_error`                  | `product`, `route`, `error_name`, `stack`, and `error_code` if it has one |

- `product` is the slug of the module, or `platform` for the host.
- `route` is the pattern of the route, such as `/gateway/servers/{serverId}`, and ends with `{path}` for an address no page has.
- A module that a customer registered (`x-…`) is always `customer_module`: its pages have no route, its flows are not
  reported, and an error says nothing more, since these names are the customer's.
- `stack` has a line `at <function> (<file>:<line>:<column>)` per frame of our own files, without host, query and message.

### Receiving the events

A module receives them with a plugin of `platformUsageReceivers`. Several can, and each gets every event:

```tsx
definePlugin(platformUsageReceivers, {
  load: () => import("./services/usageReceiver.ts").then((file) => file.usageReceiver),
});

export const usageReceiver: IUsageReceiver = {
  onPageAnnounced: ({ isRecordable }) => (isRecordable ? recording.start() : recording.stop()),
  onEvent: (event) => queue.add(event),
};
```

- `onPageAnnounced` is called before the page is rendered, and the navigation waits for it, so it returns at once. A receiver that
  arrives later gets the current page first. `isRecordable` is `false` for a page that is never recorded, for an address
  no page has, and for the pages of a module that does not set the [marks](#marks-for-recordings) or that a customer registered.
  The first page of a module can be announced twice: before the module arrived, never recordable, and after it.
- `onEvent` is called after the code that caused the event. A receiver that throws or rejects disturbs neither the
  console nor the other receivers; its error is reported to the browser (`reportError`).
- Only events from its arrival on reach a receiver, and the view of the page that is open then. None after its plugin is no longer enabled.
- Whether the person agreed, and where the events go, is up to the module.

A module that may listen only after a person agreed loads a function instead. It gets `connect`, which adds a receiver and
returns the function that removes it:

```tsx
definePlugin(platformUsageReceivers, {
  load: () => import("./services/connectReceiver.ts").then((file) => file.connectReceiver),
});

export const connectReceiver: IConnectUsageReceiver = (connect) => {
  let disconnect: (() => void) | undefined;
  choices.subscribe(async ({ isAllowed }) => {
    if (!isAllowed) return disconnect?.();
    const { usageReceiver } = await import("./usageReceiver.ts"); // loaded only after the yes
    if (choices.current().isAllowed) disconnect = connect(usageReceiver);
  });
};
```

- Until it connects a receiver, nothing is built or kept for the module. A receiver gets the page that is open when it connects,
  also when it connects again after it was removed.
- The function is called once, and again when the plugin was switched off and on. A plugin that is switched off gets nothing any more,
  and `connect` does nothing.
- `choices` stands for a store of the module: its [question](#questions-after-the-sign-in) and its section in the profile write to it.

In tests and stories, `createFakeUsageReceiver()` keeps the `events` and `pages` it gets:

```tsx
const receiver = createFakeUsageReceiver();
const test = createTestPlatform({ module: { slug: "gateway" }, usageReceiver: receiver });
// Render with <TestPlatformProvider platform={test}>, then:
await expect.poll(() => receiver.events.map(({ name }) => name)).toEqual(["flow_started", "flow_succeeded"]);
```

## Marks for recordings

An installation can have a module that records the screen of people who agreed. Every text, input, attribute and picture
is masked in such a recording. Two marks change that, and a forgotten one hides too much, never too little:

| Mark         | Effect                                           | For                                                                                                                |
| ------------ | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| Fixed text   | The text stays readable                          | Texts of our own translations without an inserted value                                                            |
| Never record | An empty box stands in place of the part or page | Everything that shows or takes a password, secret, token, code or private key, or shows a certificate; the sign-in |

**Fixed texts** come from `createFixedText`. It takes the key of a text and never the text, so a value of the API cannot
get the mark: TypeScript refuses it, and a key without a text stays masked. So does a text with a placeholder, because it
contains a value. Add it to the translation helper of the module once and use it wherever a component takes a `ReactNode`:

```tsx
import { createFixedText } from "@fundusstack/module-sdk";

const fixed = createFixedText<ITextKey>((key, options) => i18n.t(key, options));

<Button>{fixed("server.delete")}</Button>; // readable
<p>{t("server.deleteNamed", { name })}</p>; // masked, as every text without the mark
```

- A place that needs a string (`aria-label`, `placeholder`, a toast) keeps `t`: it is masked anyway.
- The components of `@fundusstack/module-sdk/components` mark their own texts (`useUiTranslation().fixed`).
- The options of a `Select` are always masked, since they show what a person chose.
- Labels of the navigation come from the module configuration and stay masked.

**Never record** is `NeverRecord` around a part, or `NEVER_RECORDED_PAGE` for a page and the pages below it:

```tsx
<NeverRecord>
  <TokenDialog />
</NeverRecord>;

createRoute({
  getParentRoute: () => parentRoute,
  path: "tokens",
  component: TokensPage,
  staticData: NEVER_RECORDED_PAGE,
});
```

It also covers the dialogs, menus and tooltips the part opens, which render at the end of the page. Sign-in screens
(`AuthLayout`) and the dialog that creates a secret have it already. Its element has no box of its own (`display: contents`).

**The module says so.** With `hasRecordingMarks: true` in `defineModule`, its pages become recordable and its plugins are no
longer hidden. Set it once every part with a secret has the mark. A module a customer registered (`x-…`) never counts.

**The check.** `expectRecordingMarks` fails when something else than a text of the translations is readable, or when a known
value of the mocked API is. Run it on every story:

```ts
await expectRecordingMarks(page, { translations: [en, de], values: ["Ada Lovelace", "Payroll server"] });
```

In this repository, the lint rule `fundus/recording-marks` also refuses the attribute of the marks outside the SDK.

A module that records the screen finds the marks with `RECORDING_SELECTORS`. A text is fixed only if its own element
matches `fixedText`, not one further up.

## The host

`@fundusstack/module-sdk/host` is for `app-platform` only. The host checks
every module configuration it loaded, in a registry of plugins:

```tsx
import { createPluginRegistry, PluginRegistryProvider } from "@fundusstack/module-sdk/host";

const registry = createPluginRegistry({
  platformVersion: "0.5.0",
  context: { principal: session.principal, tenant: session.tenant, permissions: session.permissions },
  fallbacks: { Loading: PluginSkeleton, Failed: PluginError }, // empty places by default
});
// In parallel; `position` is the index in the module list of the platform.
const result = await registry.register({ module: exported.default, slug, name, position, platform });
if (!result.ok) showWarning(result.error.reason);
registry.setContext({ ...context, permissions: changed }); // runs isEnabled again
registry.problems(); // every current warning, with its reason

render(
  <PluginRegistryProvider registry={registry}>
    <App />
  </PluginRegistryProvider>,
);
```

| Check (vault note _Module federation_)                                    | If it fails, `IPluginProblem.kind` |
| ------------------------------------------------------------------------- | ---------------------------------- |
| The export is a `defineModule` result of the shared SDK with valid fields | `module_defective`                 |
| The slug equals the registered slug                                       | `module_defective`                 |
| The platform version is in the module's range `platform`                  | `module_defective`                 |
| Offered extension points start with the module's slug and are unique      | `module_defective`                 |
| The `meta` of every plugin fits the schema of its extension point         | `module_defective`                 |
| `isEnabled` of the module and its plugins does not throw, also later      | `module_defective`                 |
| The plugin's version of the extension point is offered                    | `plugin_ignored`                   |
| The plugin fits the owner's definition: kind, `isMultiple` and `meta`     | `plugin_ignored`                   |
| An extension point for exactly one plugin has only one                    | `first_plugin_used`                |

A defective module is completely off; `register` returns the problem. A
plugin for an extension point nobody offers (its owner may not be enabled)
is ignored without a warning. Offered are the host's extension points
(`PLATFORM_EXTENSION_POINTS` unless given) and those of enabled modules.
A plugin is used only once it was checked against the definition the owner
offers, not the copy bundled in its own module: against the host's at
registration, against a module's once that module is registered. A second
registration of a registered slug is refused; the running module stays.
Registration order is
`position`, so the winner of a conflict is the same on every page load, no
matter which module loads faster.

`createModulePagesRoute({ parentRoute, platform, pages })` creates the route
`/<slug>` of a module with the loaded values of its `platformRoutes`
plugins as children. It puts the platform into the router context, renders
the children in a `PlatformProvider` and never throws: it returns an error
for a page that is not a function or throws, and for any route, at any
depth, that is not below it.

`app-platform` loads every module of the tenant this way:

```tsx
import {
  createEventStream,
  createModulePagesRoute,
  createPlatform,
  createPlatformRuntime,
  createPluginRegistry,
  PlatformRuntimeProvider,
  PluginRegistryProvider,
  SDK_VERSION,
} from "@fundusstack/module-sdk/host";
import { platformRoutes } from "@fundusstack/module-sdk";

// One per page: the realtime channel, the event bus on it, the language and the theme.
const runtime = createPlatformRuntime({
  server: createEventStream({ tenantId: session.tenant.id }),
  language: session.language,
  theme: "light",
});
const registry = createPluginRegistry({ platformVersion: SDK_VERSION, context, bus: runtime.bus });
const exported = await loadRemote<{ default: unknown }>("fundus_gateway/module");
const platform = createPlatform({
  principal: session.principal, // only id, type and displayName are copied
  tenant: session.tenant,
  module: { slug: "gateway", name: "Gateway", version: "1.4.0" },
  permissions: { has: (permission) => current.has(permission) }, // asked on every check
  toast: ({ title, description, tone }) => showToast(title, description, tone),
});
await registry.register({
  module: exported?.default,
  slug: "gateway",
  name: "Gateway",
  position: 0,
  platform,
});
const pages = await Promise.all(registry.resolve(platformRoutes).map((plugin) => plugin.load?.()));
const route = createModulePagesRoute({ parentRoute: layoutRoute, platform, pages });
render(
  <PluginRegistryProvider registry={registry}>
    <PlatformRuntimeProvider runtime={runtime}>
      <RouterProvider router={router} />
    </PlatformRuntimeProvider>
  </PluginRegistryProvider>,
);
runtime.preferences.set({ theme: "dark" }); // every useTheme() renders again
```

- `SDK_VERSION` is the version of the platform the host runs: the module
  SDK is released in one version with the platform, and the build preset
  writes `^<major>.<minor>` of it into `platform`.
- `createPlatform` copies a list of permissions; given an object with
  `has`, it asks it on every check, so the platform object follows a change
  of the user's permissions without a new one.
- `createPluginRegistry({ …, bus: runtime.bus })`: the listeners of every
  registered module receive their events while the module is enabled. The
  host publishes its own events as `platform`
  (`runtime.bus.publish("platform", event, payload)`).
- `connectUsageReceivers({ plugins: registry, usage: runtime.usage })` gives every enabled receiver the
  usage events. The host tells `runtime.usage` which page comes next (`announcePage`) and which is shown (`showPage`).
- `createEventStream` keeps one `EventSource` on
  `GET /api/platform/v1/events?types=…` for the types all receivers
  subscribed to, reopens it when that set changes, drops events of any
  other tenant and hands on only the small envelope. A message from another
  origin (after a redirect) closes the connection. `close()` it and the bus
  on sign-out or a change of tenant.
- A host provides the shared singleton only when its build imports the root
  entry `@fundusstack/module-sdk`, not only `/host`. Both entries share one
  instance of the SDK's state in the host's build.
- On sign-out and a change of tenant or principal the host loads the page
  again; on a change of permissions it calls `registry.setContext`, so
  `isEnabled` runs again without a reload.

## `/components` and `/styles`

The Fundus design system: accessible, presentational React components,
layouts and the shared login screen that every Fundus product is built with.

- **Presentational only:** components render props and report user intent; the
  product owns data, rules and state.
- **Accessible:** behaviour from [Radix UI](https://www.radix-ui.com) and
  [cmdk](https://cmdk.paco.me); every story is tested with axe.
- **Themeable:** light, dark and system themes and a brand accent via CSS variables.
- **Translated:** the kit's own texts (close buttons, table sorting, the login
  screen, …) come from i18next in English and German and follow the page's
  language; see [Language](#language).

### Setup

```bash
pnpm add @fundusstack/module-sdk react react-dom
```

Without Tailwind, import the precompiled stylesheet once:

```ts
import "@fundusstack/module-sdk/styles/styles.css";
```

With Tailwind CSS v4, import the tokens instead (gives your code `bg-surface`,
`text-fg-muted`, `shadow-raised`, …):

```css
@import "tailwindcss";
@import "@fundusstack/module-sdk/styles/theme.css";
```

Then wrap the app once and pick a theme:

```tsx
import { Toaster, TooltipProvider, UiTranslationProvider } from "@fundusstack/module-sdk/components";

// <html data-theme="system">  (light | dark | system)
<UiTranslationProvider language={language}>
  <TooltipProvider>
    <App />
    <Toaster />
  </TooltipProvider>
</UiTranslationProvider>;
```

The base styles also give every enabled interactive element (buttons, links,
menu items, tabs, checkboxes, …) a pointer cursor, including your own buttons;
a `cursor-*` class overrides it.

Fonts (all open source, served by the product):

| Role      | Face       | Package                      | Token            |
| --------- | ---------- | ---------------------------- | ---------------- |
| Body      | Inter      | `@fontsource-variable/inter` | `--font-sans`    |
| Headings  | Geist      | `@fontsource-variable/geist` | `--font-display` |
| Labels    | Space Mono | `@fontsource/space-mono`     | `--font-label`   |
| Code, IDs | DM Mono    | `@fontsource/dm-mono`        | `--font-mono`    |

Missing faces fall back to Inter and then the system font.

### Components

| Area         | Exports                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Basics       | `Button`, `IconButton`, `Badge`, `Avatar`, `AvatarGroup`, `Logo` (whole, in its own proportions, with the initials as fallback), `Kbd`, `KbdShortcut`, `Spinner`, `Separator`, `Skeleton` (and `SkeletonGroup`, `SkeletonValue`, `ListSkeleton`, `DescriptionListSkeleton`, `FieldSkeleton`, `TileGridSkeleton`, see below), `Heading`, `Text`, `Code`, `Link`, `CopyButton`, `CodeBlock`, `Toggle`, `ToggleGroup`, `QrCode`, `NavigationIcon` (the icon set `NAVIGATION_ICONS` that manifests name, checked by `isNavigationIconName`) |
| Forms        | `Form` (checks its fields when the user leaves them), `FormProblem`, `Field`, `Fieldset`, `Label`, `Input`, `Textarea`, `Checkbox`, `RadioGroup`, `Switch`, `Select`, `Slider`, `SegmentedControl`, `Combobox`, `DatePicker` (a day, picked in a calendar), `TagInput` (several choices as tags, in a field to type in; with `canAddText` also texts that are no option), `TagList` (the same tags, read-only), `Tile` and `TileGrid` (choices as boxes in two columns), `FileDropzone`, `useFieldControl`                              |
| Overlays     | `Tooltip`, `InfoPopover`, `HoverPopover` (details of a tag or count on hover), `Popover`, `DropdownMenu`, `ContextMenu`, `Dialog`, `AlertDialog`, `SafeDeleteDialog` (asks to type a word before it deletes), `Sheet`, `Drawer` (details beside a list that stays usable), `Command`, `CommandDialog`, `CommandMenu`, `CommandMenuTrigger`, `Toaster`, `toast`, `toastPromise`, `dismissToast`                                                                                                                                          |
| Navigation   | `Tabs`, `Accordion`, `Breadcrumb`, `Pagination`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Data display | `Card`, `Table`, `DataTable`, `RowMenu` and `RowContextMenu` (the actions of a row outside a `DataTable`), `Expandable`, `Highlight` (marks what a search found), `EmptyState`, `Alert`, `FeatureOffInDemo`, `Progress`, `ScrollArea`, `DescriptionList`, `Timeline`, `StatusIndicator`, `Readout`                                                                                                                                                                                                                                      |
| Layouts      | `AppShell`, `AppShellBanner`, `AppShellTopBar`, `AppShellHeader`, `AppShellBody`, `Sidebar` (+ `SidebarHeader`, `SidebarContent`, `SidebarGroup`, `SidebarItem`, `SidebarFooter`), `Page`, `PageHeader`, `PageBackBar`, `PageSection`, `SaveBar` (unsaved changes of a page), `AuthLayout`                                                                                                                                                                                                                                              |
| Screens      | `LoginScreen`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| URLs         | `UrlControl`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Secrets      | `SecretReference`, `SecretControl`, `SecretPicker`, `SecretCreateForm`, `SecretReplaceForm`                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Access       | `PrincipalPicker`, `AssignmentEditor`, `principalKey`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Utilities    | `cn`, `buttonVariants`, `badgeVariants`, `useCommandMenuShortcut`, `commandMenuShortcutKeys`                                                                                                                                                                                                                                                                                                                                                                                                                                            |

Compound components export their parts:

| Component          | Parts                                                                                                                                                                                                                                                                                     |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Accordion`        | `AccordionItem`, `AccordionTrigger`, `AccordionContent`                                                                                                                                                                                                                                   |
| `AlertDialog`      | `AlertDialogTrigger`, `AlertDialogContent`, `AlertDialogHeader`, `AlertDialogTitle`, `AlertDialogDescription`, `AlertDialogFooter`, `AlertDialogAction`, `AlertDialogCancel`                                                                                                              |
| `Breadcrumb`       | `BreadcrumbList`, `BreadcrumbItem`, `BreadcrumbLink`, `BreadcrumbPage`, `BreadcrumbSeparator`                                                                                                                                                                                             |
| `Card`             | `CardHeader`, `CardContent`, `CardFooter` (`tone` for a notice about the card)                                                                                                                                                                                                            |
| `DataTable`        | `DataTableToolbar` (above the table: search on the left, filters on the right), `DataTableFilter`                                                                                                                                                                                         |
| `Command`          | `CommandInput`, `CommandList`, `CommandEmpty`, `CommandGroup`, `CommandItem`, `CommandSeparator`, `CommandShortcut`                                                                                                                                                                       |
| `ContextMenu`      | `ContextMenuTrigger`, `ContextMenuContent`, `ContextMenuGroup`, `ContextMenuLabel`, `ContextMenuItem`, `ContextMenuCheckboxItem`, `ContextMenuRadioGroup`, `ContextMenuRadioItem`, `ContextMenuSeparator`, `ContextMenuSub`, `ContextMenuSubTrigger`, `ContextMenuSubContent`             |
| `Dialog`           | `DialogTrigger`, `DialogContent`, `DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogBody`, `DialogFooter`, `DialogClose`                                                                                                                                                         |
| `DropdownMenu`     | `DropdownMenuTrigger`, `DropdownMenuContent`, `DropdownMenuGroup`, `DropdownMenuLabel`, `DropdownMenuItem`, `DropdownMenuCheckboxItem`, `DropdownMenuRadioGroup`, `DropdownMenuRadioItem`, `DropdownMenuSeparator`, `DropdownMenuSub`, `DropdownMenuSubTrigger`, `DropdownMenuSubContent` |
| `Popover`          | `PopoverTrigger`, `PopoverAnchor`, `PopoverContent`, `PopoverClose`                                                                                                                                                                                                                       |
| `RadioGroup`       | `RadioGroupItem`                                                                                                                                                                                                                                                                          |
| `SegmentedControl` | `SegmentedControlItem`                                                                                                                                                                                                                                                                    |
| `Select`           | `SelectTrigger`, `SelectValue`, `SelectContent`, `SelectGroup`, `SelectLabel`, `SelectItem`, `SelectSeparator`                                                                                                                                                                            |
| `Sheet`            | `SheetTrigger`, `SheetContent`, `SheetHeader`, `SheetTitle`, `SheetDescription`, `SheetBody`, `SheetFooter`, `SheetClose`                                                                                                                                                                 |
| `Table`            | `TableHeader`, `TableBody`, `TableFooter`, `TableRow`, `TableHead`, `TableCell`, `TableCellText`, `TableCaption`                                                                                                                                                                          |
| `Tabs`             | `TabsList`, `TabsTrigger`, `TabsContent`                                                                                                                                                                                                                                                  |
| `ToggleGroup`      | `ToggleGroupItem`                                                                                                                                                                                                                                                                         |

Rows, their actions and their details:

- **A row opens as a whole.** `onRowClick` of `DataTable` makes the row clickable; `getCanOpenRow` leaves out rows that lead
  nowhere. Keep a link or button to the same place in a cell for the keyboard. `openRowId` marks the row whose details
  are open beside the table.
- **Actions of a row** come from `getRowActions` as `IRowAction`s: a menu at the end of the row, and the same menu on a
  right click. `getHasGapBelow` sets rows apart, so that they look like two tables under one header.
- **`Drawer`** shows the details of an entry beside its list. It opens below the top bar of `AppShell`; its left edge
  changes the width by mouse, with the arrow keys, and back with a double click. A page keeps the width with `width` and
  `onWidthChange`, and makes room with `--drawer-width`.
- **`PageHeader`** takes `back` on a page below another one: a bar with the way to the parent page that stays at the top.

Forms (policy 13 § 13.5):

- **A field is checked when the user leaves it.** Put the fields into a `Form` and pass each `Field` its `problem` on every
  render, or `isMissing` for an empty required entry; the field decides when to show it. An empty field nobody typed in
  waits for the submission, and a message goes as soon as the entry is right. `error` shows at once, for what a server refused.
- **The submit button stays enabled.** Submitting shows every `problem` and focuses the first. `onSubmit` is called in any
  case, so return while something is wrong. `FormProblem` says what is wrong outside a `Field`.

```tsx
<Form onSubmit={handleSubmit}>
  <Field label={t("name")} required isMissing={name.trim() === ""}>
    <Input value={name} onChange={handleNameChange} />
  </Field>
  <Field label={t("url")} required isMissing={url === ""} problem={!isHttpsUrl(url) && t("urlProblem")}>
    <Input value={url} onChange={handleUrlChange} />
  </Field>
  <Button type="submit">{t("save")}</Button>
</Form>
```

Loading and empty places (policy 13 § 13.4):

- **Placeholders have the shape of what loads.** A column of a `DataTable` names its `skeleton` (`text`,
  `text-with-description`, `icon-with-text`, `badge`, `badges`, `code`, `number`), `SkeletonValue` stands for a single value,
  and `ListSkeleton`, `DescriptionListSkeleton`, `FieldSkeleton` and `TileGridSkeleton` for the component they are named after.
  Put them into one `SkeletonGroup` per place, which tells screen readers once that it loads.
- **`EmptyState`** with `size="compact"` needs little height, for a section among others.
- **The tone `external`** of `Badge` and `Alert` (violet) marks what another system manages, such as synced users.
- **A `Link` in an `Alert`** has the colour of the text and a chevron, never the primary colour.

Every interface and type is named `I<Name>` (policy 07 § 7.6): components with props of their own export
them as `I<Name>Props` (`IButtonProps`, `IDialogContentProps`, …). Further types: `IComboboxOption`,
`IDataTableColumn`, `IDataTableSort`, `ISortDirection`, `IDescriptionListItem`, `ITimelineItem`, `ILoginStep`, `ILoginAction`,
`IMfaSubmission`, `ILoginScreenProps`, `IAuthMethod`, `IEmailCodeMethod`, `ISsoMethod`, `ICommandMenuGroup`, `ICommandMenuItem`,
`IUrlControlAddress`, `IUrlControlSource`, `IUrlControlProblem`, `ISecretStatus`, `ISecretAddress`, `ISecretPickerEntry`, `ISecretDraft`, `IPrincipalReference`,
`IPrincipalCandidate`, `IAssignedItem` and `IUiTranslationProviderProps`.

A control that shows more text than its label, such as the keys of a
shortcut, keeps that text out of its visible label (WCAG 2.5.3, Label in
Name): `KbdShortcut` with `isDecorative` draws its keys as generated content
and hides them from assistive technology, and `Avatar` draws its initials
the same way, like a picture. `CommandMenuTrigger` names its button by
`label` alone and states the shortcut in `aria-keyshortcuts`.

Boolean props of the kit's own start with `is`, `has` or `should` (`isLoading`, `hasDot`, `isCloseHidden`,
`isLabelHidden`, `isCaptionShown`, `isSortable`, `isCollapsible`, `isActive`, `shouldTruncate`, …); props
that keep the name of the HTML attribute or Radix prop they pass on stay as they are (`disabled`,
`required`, `open`, `defaultOpen`, `asChild`).

`CommandMenu` is the command palette of a console, opened by
`CommandMenuTrigger` and by ⌘K or Ctrl+K (`useCommandMenuShortcut`). It
takes data, not children: groups of items with a label, an optional
description, icon (a name of the icon set), keywords and shortcut, and an
`onSelect` that runs once the menu has closed and given focus back. It
filters by the search itself (each word typed starts a word of the label
or description, or is a keyword in full); a group with `shouldFilter: false` holds
results the app already searched for, e.g. on a server, with `isLoading`
while they are on their way:

```tsx
const [open, setOpen] = useState(false);
const [search, setSearch] = useState("");
useCommandMenuShortcut(() => setOpen((current) => !current));

<CommandMenuTrigger label={t("search")} onClick={() => setOpen(true)} />
<CommandMenu
  open={open}
  onOpenChange={setOpen}
  search={search}
  onSearchChange={setSearch}
  isLoading={users.isFetching}
  groups={[
    { id: "pages", heading: t("goTo"), items: pages },
    { id: "users", heading: t("users"), shouldFilter: false, items: foundUsers },
  ]}
  placeholder={t("searchPagesAndUsers")} // "Search or type a command…" by default
/>;
```

```tsx
import { LoginScreen, type ILoginStep } from "@fundusstack/module-sdk/components";

<LoginScreen
  productName="Fundus"
  methods={[{ type: "oidc", id: "entra", label: "Microsoft Entra ID" }, { type: "email-code" }]}
  step={step} // mapped from the status of `/auth/sign-ins`; its texts follow the `UiTranslationProvider`
  onSsoSignIn={(method) => startSso(method.id)}
  onEmailSubmit={(email) => createSignIn(email)}
  onEmailCodeSubmit={(code) => verifyEmailCode(code)}
  onResendCode={() => resendCode()}
  onMfaEnroll={(name) => enrollMfa(name)}
  onMfaSubmit={(submission) => verifyMfa(submission)} // { code } or { recoveryCode }
  onRecoveryCodesSaved={() => continueToReturnTarget()}
  onRestart={() => startOver()}
/>;
```

The platform signs in without passwords. The `LoginScreen` is a
controlled step machine:
the host calls the sign-in API and passes the current `ILoginStep` (`email`,
`email-code`, `mfa`, `mfa-enrollment`, `recovery-codes`); the screen holds
only its form fields. It enforces the input and display rules every host
needs: six-digit code fields with `autocomplete="one-time-code"`, no hint
whether an address exists, and secrets (the authenticator key, recovery
codes) rendered from props only, never stored.

`methods` lists the sign-in methods of the host as `IAuthMethod`s: at most
one `email-code` (`IEmailCodeMethod`, the 6-digit code by email) and one
`oidc` entry per identity provider (`ISsoMethod`, a single sign-on button that
calls `onSsoSignIn`). There are no passwords, and MFA is a step the server
decides, not a method. `isBreakGlassOnly` on the
`email-code` method puts the code form behind an emergency-account entry,
and `disabledActions` turns off the step's `submit` or the `resend` alone
while a rate limit (`Retry-After`) lasts. A minute into the
`email-code` step the screen tells everybody what to do when no email came, since the host must not say that none was
sent. `isPending` disables the form while a request is in progress.

The screen is the module `src/modules/login/`: one component per step (`EmailStep`, `EmailCodeStep`,
`MfaStep`, `MfaNameStep`, `MfaScanStep`, `RecoveryCodesStep`) and the small parts they share, so each
file stays within the limits of policy 07. Only `LoginScreen` and its types are exported.

`toast(title, options)` shows a toast and returns its id; `variant` (`success`, `error`, `warning`,
`info`, `loading`) picks the icon, and a toast with the `id` of an earlier one replaces it.
`toastPromise(promise, { loading, success, error })` follows a promise, and `dismissToast(id)` closes a
toast, or every toast without an id. The toasts of the page are one store, shared by the host and every
module (`useToastStore`, created once with `memoize` of `@fundusstack/platform-sdk/core`).

### Materials

The look is flat and warm: paper-like cream neutrals in light mode, cool
near-black in dark mode, hairlines instead of shadows, near-square corners,
ink-black primary actions, orange for what you act on and chalkboard green for
what you read.
Every surface is one of four flat materials. Use the same utilities when
building product UI:

| Material | Utilities                                                   | Used by                             |
| -------- | ----------------------------------------------------------- | ----------------------------------- |
| Chassis  | `surface-chassis`                                           | Canvas, sidebar                     |
| Panel    | `bg-surface` + `border`; `shadow-popover` / `shadow-dialog` | Cards, dialogs, menus               |
| Well     | `bg-field` / `bg-surface-sunken` + `border`                 | Inputs, tracks, code, table headers |
| Key      | `bg-control` + `border`; `bg-primary` for the main action   | Buttons, toggles, active items      |

Cards that introduce a feature, a product or an option cut their top-right
corner: `notch` utility or `<Card isNotched>`. Drawings beside them are hairline
axonometric outlines with one part in the `data` green.

Only floating panels (menus, popovers, dialogs) cast a shadow. Details:
`rule-t` / `rule-b` (hairline dividers), `label-caps` (monospaced uppercase
labels), `led` with `--led` (square status pixels) and `spectrum` (mint to
chalkboard with one orange step, as hard-edged bands; tokens `--fui-spectrum-1…5`).
An optional grain for the canvas: `--fui-texture: var(--fui-grain)`.

### Language

Every text of the kit itself is an i18next resource in
`src/locales/<language>/ui.json`, in English (`en`) and German (`de`);
components take no translation tables. `UiTranslationProvider` sets the
language for every component below it, a BCP 47 tag (`de`, `de-AT`); a
language the kit does not have, or a page without the provider, gets
English.

The kit has an i18next instance of its own and does not use the host's. The
host and every module share the kit as one strict singleton, but not i18next:
each module bundles its own i18next and brings its own translations (Module
SDK, "A module brings and loads its own translations"). So the kit cannot
reach a module's instance, and relying on the host's would tie every module to
an instance it does not share. The host renders `UiTranslationProvider` once at
its root with the user's language; modules render inside it and get the same
language without doing anything.

A prop remains where a caller needs another text than the kit's: `caption` of
`DataTable`, `placeholder` of `CommandMenu`, `closeLabel` of `DialogContent` and
`SheetContent`, `dismissLabel` of `Alert`, `label`, `copiedLabel` and
`failedLabel` of `CopyButton`, `placeholder`, `searchPlaceholder` and
`emptyText` of `Combobox`, `label` and `listLabel` of `Toaster`, and the
`aria-label` of `Breadcrumb` and `SidebarContent`. Without them the kit's
text in the page's language shows.

Policy 07 § 7.15 (1) applies to every file of the kit except `*.stories.tsx`:
no literal is a JSX text or the value of `aria-label`, `title`, `alt` or
`placeholder`. oxlint's `react/jsx-no-literals` enforces it for JSX text in
every `.tsx` file of the package but the stories (§ 7.16). The example console
in `src/modules/console/` is held to the same rule: its texts are the English
resources `src/modules/console/locales/en/console.json`, read through `useConsoleText()`, and
are not part of the published package.

### Access

Who may do what. Presentational: the product reads the principals and sends
the changes.

- `PrincipalPicker` chooses users, teams or service accounts: one kind at a
  time (`type`), searched by name, with checkboxes. The product passes the
  `candidates` of the open kind and search; `selected` and `excluded` hold
  principals by `principalKey` (`<type>:<id>`), so the choice survives
  switching the kind.
- `AssignmentEditor` lists what is given: the roles or permissions of a
  principal, with a picker for more (`options`, `onAdd`), or the principals
  with a right on something, with `columns` for the right and `actions` for a
  button that opens a dialog with a `PrincipalPicker`. An item with
  `canRemove: false`, e.g. an inherited one, has no remove button.

### URLs

`UrlControl` is the presentational part of a URL field; the data-bound
`UrlField`, which loads the sources, is in `@fundusstack/module-sdk`. Without
`sources` it is a plain URL input. With them, a switch chooses between each
source and "Custom URL": in a source (`sourceId`) the user picks one of its
`addresses`, and the URL is shown read-only with a link to `manageHref`. An
address with `canBeChosen: false` is greyed out. `problem` warns that the
address cannot be chosen any more (`unavailable`) or that its target is gone
(`missing`). Label, help text, error, `required` and `disabled` come from a
surrounding `Field`, and `ref` points to what the user fills in.

### Secrets

The presentational parts of a secret field; the data-bound field that loads
and binds secrets is in `@fundusstack/module-sdk`. None of them ever receives
the value of a stored secret, and none of them calls a server.

- `SecretReference` shows a reference `secret://<path>/<NAME>` as a chip: a
  lock, the folder path in grey, the name in bold, the source
  (`sourceLabel`, "Internal" without it) and a `status` other than `ok`:
  `missing`, `sourceUnavailable`, `noAccess` or `unknown` (with the last two
  only the path shows; `unknown` is for the time until the product knows).
- `SecretControl` is the form control around them: the chosen `reference`, a
  button ("Choose Secret", "Change") that opens a popover with its children,
  a picker or a form, and "Remove Secret" (`onRemove`) unless it is required.
  It takes label, help text, `required` and `disabled` from a surrounding
  `Field`. `view` names what the popover shows, so the focus moves to the
  first input when a form replaces the picker.
- `SecretPicker` is a command list (cmdk) over one folder at a time. The
  product passes the `entries` of the open `path`, or, while `search` is not
  empty, the secrets it found anywhere, which show as path and name; it
  filters nothing itself. `recent` secrets are on top while the search is
  empty. Enter opens a folder (`onPathChange`) or chooses a secret
  (`onSelect`); Backspace in the empty search and "Parent Folder" go up a
  level. `canCreate` offers "Create New Secret Here" (`onCreate`), and
  `isLoading`, `isSourceUnavailable`, `isSourceRefused` and `error` say why the
  list is empty. A secret or folder
  with `isBindable: false` shows "Not bindable" and can be neither
  chosen nor opened.
- `SecretCreateForm` asks for a name, pre-filled from `suggestedName`, and a
  masked value with a button that shows it. The value keeps its line breaks,
  so a pasted PEM key arrives as it is; the input grows with its lines. Enter
  submits while the value is masked and adds a line while it is shown. On submit it checks both as the
  platform does (a name of `[A-Z_][A-Z0-9_]*`, a value of at most 64 KiB) and
  calls `onSubmit` with `{ name, value }`; `isSubmitting` and `error` show
  the product's progress and failure. Its submit event stays in the form, so
  a form around the field does not submit too.
- `SecretReplaceForm` asks for a new value alone; it starts empty.

```tsx
<SecretPicker
  path={path}
  onPathChange={setPath}
  search={search}
  onSearchChange={setSearch}
  entries={search === "" ? folder.data : results.data}
  recent={recent}
  value={current}
  onSelect={handleSelect}
  canCreate={canWrite}
  onCreate={handleCreate}
  isLoading={folder.isFetching}
/>
```

### Branding

Override the brand colours (or any `--fui-*` token) after the stylesheet. The
accent (`--fui-accent*`, orange) marks what you act on: focus, checked
controls, the active tab, links, selection. The data colour (`--fui-data*`,
chalkboard green) marks what you read: charts, progress, status and
informational badges (`tone="data"`). Primary buttons use the ink
`--fui-primary*` tokens.

```css
:root {
  --fui-accent: #0a7c66;
  --fui-accent-hover: #086a57;
  --fui-accent-subtle: light-dark(#e6f4f1, rgb(10 124 102 / 0.18));
  --fui-accent-fg: light-dark(#086a57, #6fd6bf);
  --fui-ring: rgb(10 124 102 / 0.7);
}
```

Typefaces are tokens too. For example, to set headings in Hanken Grotesk
(`@fontsource-variable/hanken-grotesk`):

```css
:root {
  --font-display: "Hanken Grotesk Variable", ui-sans-serif, system-ui, sans-serif;
}
```

When replacing `--font-sans`, also set `--fui-font-features: normal` to drop
Inter's OpenType features. Monospace weight is tunable with `--fui-mono-weight`.

## Tests and stories

`@fundusstack/module-sdk/fakes` runs a module without the host, the
platform or a sign-in: a fake platform with the host's checks for tests,
and story helpers that mount the module configuration as the host does.

```tsx
import { createTestPlatform, TestPlatformProvider } from "@fundusstack/module-sdk/fakes";
import module from "../src/module.ts";

const test = createTestPlatform({
  module: { slug: "gateway" },
  permissions: ["gateway.use"],
  language: "de",
  fetch: (request) => Response.json({ data: [] }),
});
await test.register(module); // the checks of the host; its plugins and listeners run
render(
  <TestPlatformProvider platform={test}>
    <ServerList />
  </TestPlatformProvider>,
);
act(() => test.setPermissions(["gateway.use", "gateway.approve_servers"])); // isEnabled runs again
act(() => test.publish(handoffOpened, { handoffId: "hnd_1" })); // as its owner
act(() => void test.emit({ type: "gateway.server.approved", data: { serverId: "srv_1" } }));
act(() => test.setTheme("dark")); // useTheme() renders again
expect(test.published).toContainEqual({
  publisher: "gateway",
  event: "handoff.open_requested",
  payload: { handoffId: "hnd_1" },
});
expect(test.toasts).toEqual([{ title: "Approved", tone: "success" }]);
expect(test.requests.map((request) => request.url)).toContain(`${location.origin}/api/gateway/v1/servers`);
```

- The test platform has a test user (`usr_test`) in a test tenant
  (`ten_test`), module `sample` unless given, no permissions unless given,
  English and the light theme unless given, and applies the host's `fetch`
  rules; without a `fetch` handler requests go to the global `fetch`, for
  MSW. Errors of event handlers and listeners are collected in `errors`.
- `register` checks a module configuration as the host does
  ([The host](#the-host)) and returns the problem of a defective module. A
  configuration imported from its source has no `platform` yet: it gets the
  range the build preset would set from `platformVersion`, the version of
  the installed module SDK unless given.
- The host's extension points are offered. A plugin for an extension point
  of another owner (from a contracts package) needs that extension point in
  `extensionPoints`, unless its owner is registered too.
- `setPermissions` changes the permissions of every platform object of the
  test platform and runs `isEnabled` again; `TestPlatformProvider` renders
  its children anew, as the host does on a change of access.
- `published` lists every browser event the bus delivered, whoever
  published it; `test.runtime.bus.subscribe(event, handler)` receives
  events like `useEvent`.

### Stories

One story per route of a module, and one per plugin for an extension point
that renders a component (policy 06 § 6.4):

```tsx
// src/module.stories.tsx
import { ModuleRouteStory, PluginStory } from "@fundusstack/module-sdk/fakes";
import { serverTabs } from "@fundusstack/gateway-sdk/extension-points";
import module from "./module.ts";

export const Approvals: Story = {
  render: () => <ModuleRouteStory module={module} path="/approvals" permissions={["gateway.use"]} />,
};

export const CostsTab: Story = {
  render: () => (
    <PluginStory
      module={module}
      extensionPoint={serverTabs}
      props={{ serverId: "srv_1" }}
      permissions={["x-costs.view"]}
    />
  ),
};
```

- `ModuleRouteStory` registers the module in a test platform, loads the
  values of its enabled `platformRoutes` plugins and mounts them below
  `/<slug>` with `createModulePagesRoute`, as the host does, at `path`
  (with search parameters). `createModulePagesRouter` returns the same
  router, its query client and the test platform for a test; it rejects
  for a defective module.
- `PluginStory` renders the plugin of the module for `extensionPoint` (the
  one at `index` among them, `0` by default) with `props`, lazily, in its
  error boundary and the platform context of its module, and nothing while
  the module or the plugin is not enabled. It offers the extension point
  unless the host or the module itself does.
- Both take the arguments of `createTestPlatform`, or a test platform as
  `platform` for a story or test that changes permissions or publishes
  events. Created by the story, the test platform answers `fetch` with the
  global `fetch`, so MSW's handlers of the story answer it.
- In a test, render them inside `await act(async () => …)`: they suspend
  until the module is registered.
- `uncoveredRoutes(router, paths)` lists the pages (routes without
  children) of the router of `createModulePagesRouter` that none of the
  addresses opens; a test asserts `[]` with the addresses of the stories
  (`/<slug><path>`).

### MSW, Vitest and module tests

Every story answers its API requests with MSW: the same handlers in
Storybook (MSW's service worker), in Vitest (MSW's server) and in
Playwright module tests against the built Storybook
(`iframe.html?id=<story-id>`).

```bash
pnpm add -D msw vite vitest playwright axe-core
```

```ts
// .storybook/main.ts
import { mockServiceWorker } from "@fundusstack/module-sdk/storybook";
import { mergeConfig } from "vite";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.tsx"],
  framework: "@storybook/react-vite",
  viteFinal: (config) => mergeConfig(config, { plugins: [mockServiceWorker()] }),
};
```

```tsx
// .storybook/preview.tsx
import { mockApiLoader } from "@fundusstack/module-sdk/fakes";

const preview: Preview = { loaders: [mockApiLoader] };
```

```ts
// vitest.setup.ts
import { setupMockApi } from "@fundusstack/module-sdk/vitest";

export const mockApi = setupMockApi();
```

```tsx
// a story: a list of handlers, or named lists, so a story replaces one list of its meta
export const Unavailable: Story = {
  parameters: {
    mockApi: {
      handlers: { gateway: [http.all("*/api/gateway/*", () => new HttpResponse(null, { status: 503 }))] },
    },
  },
};
```

- Every story starts with only its own handlers. A request below `/api/`
  that no handler answers is a warning in Storybook and fails in Vitest.
- With `parameters: { mockApi: { isDelayed: import.meta.env.DEV } }` in
  `.storybook/preview.tsx` every answer takes a short random time while
  somebody looks at the stories, and none in the built Storybook the tests
  open. `&globals=mockApi:slow` in the address makes it four seconds, to look
  at the loading states.
- `storybook build` writes MSW's worker of the installed `msw` next to
  `iframe.html`, and the worker is registered relative to the page, so a
  static Storybook works from any path.

```ts
// playwright.config.ts: one port per app or package, so they run side by side
import { defineModuleTestConfig } from "@fundusstack/module-sdk/playwright";

export default defineModuleTestConfig({ port: 6108 });
```

```ts
// test/invoices.spec.ts
import { expect, expectAccessible, openStory, test } from "@fundusstack/module-sdk/playwright";

test("the invoices page lists the invoices", async ({ page }) => {
  await openStory(page, "module--invoices");
  await expect(page.getByRole("heading", { level: 1, name: "Invoices" })).toBeVisible();
  await expectAccessible(page);
});
```

- The config serves `storybook-static/` with `vite preview` and runs
  `test/**/*.spec.ts` (`MODULE_TESTS`); exclude them from Vitest with
  `exclude: [...configDefaults.exclude, "test/**/*.spec.ts"]`. Run
  `storybook build` first.
- When something listens on the port already, the tests fail with "… is
  already used": it may be the Storybook of another checkout. Stop it, or set
  `FUNDUS_REUSE_TEST_SERVER=1` to test that server on purpose.
- `openStory` waits until the story's loaders, render and `play` function
  have finished; a missing or failing story fails the test.
- `expectAccessible` runs axe-core for WCAG 2.2 AA and best practices,
  colour contrast included (`region` is off, as a story shows part of a
  page); `{ scope: "component" }` also leaves out the rules only a whole
  page meets.
- `expectRecordingMarks` checks the
  [marks for recordings](#marks-for-recordings).
- `updateStoryArgs` rerenders the open story with new args, as Storybook's
  controls do; `storyArgCalls` returns the calls of an arg of `fn()` from
  `storybook/test` since the last render.
- `test` fails a test whose page throws an uncaught error or sends a
  request below `/api/` that no handler of the story answers.

## Tests of this package

```bash
pnpm storybook                                        # http://localhost:6006
pnpm --filter @fundusstack/module-sdk test            # package tests (Vitest)
pnpm test:modules --filter=@fundusstack/module-sdk    # module tests (Playwright against the built Storybook)
```

The Storybook toolbar switches theme, language (English, German) and the heading face (candidates: Geist,
Hanken Grotesk, Schibsted Grotesk, Inter). "Examples / Gateway console" is a small
navigable app and "Foundations / Type specimen" shows every text style, for
judging both on realistic content.

The tests are in `test/` (policy 06), those of the components in `test/components/`.

Adding a component: keep it presentational, accept `className`, take its own
texts from `useUiTranslation()` with keys in `src/modules/components/locales/en/ui.json` and
`src/modules/components/locales/de/ui.json`, write stories for its states, export it from
`src/components.ts` and add it to the table in [Components](#components). A story in German sets
`globals: { language: "de" }`. A story whose component reports to its host takes the callback as an arg of `fn()` from
`storybook/test`, so a module test can read its calls.

The kit's components (layouts such as `AppShell` and `Page` included) are in `src/modules/components/`; `login` holds the
`LoginScreen` and its sign-in methods, `secretControls` the secret components, `urlControls` the address components,
`access` the principal picker and the assignment editor. `console`, the example console, and `foundations`, the pages about
tokens, materials and type, are shown in Storybook only.

Every exported React component (`PlatformProvider`, `PlatformRuntimeProvider`,
`PluginRegistryProvider`, `TestPlatformProvider`, `ModuleRouteStory`,
`PluginStory`, `DevHost`, `SecretField`, `UrlField` and every component of `/components`) has stories in the `*.stories.tsx` next to the file
that defines it; `test/stories.test.ts` fails for one without.
`useRequestedAction` has stories too. The stories use the example
configuration of the vault note _Module SDK_ in `test/fixtures/`, and mock
the API with MSW (`parameters.mockApi`).

- **Module tests** (`*.spec.ts`, Playwright) open the stories of the built
  Storybook in Chromium. `stories.spec.ts` opens every story and fails on an
  error or an axe violation, colour contrast included. The others test the
  components and hooks as a page uses them: the platform, the language and
  the theme of `TestPlatformProvider`, `isEnabled` again after a change of
  permissions, events in both directions (`testPlatform.spec.ts`); events
  between two modules, a publisher that is not allowed, no replay and a
  failing handler (`events.spec.ts`); `usePlugin` with loading, failed and
  value plugins and the plugins of other modules (`plugins.spec.ts`);
  `ModuleRouteStory`, `PluginStory` and `useRequestedAction`
  (`moduleStories.spec.ts`); `SecretField` against a fake secret store with
  every status, search, folders, recently used secrets and a new secret
  (`secretField.spec.ts`); `UrlField` with, without and with failing sources
  (`urlField.spec.ts`); the development host with the developer's
  permissions, language and theme, a defective and an unavailable module
  (`devHost.spec.ts`); the behaviour of the components as a user drives them
  (`components/`), e.g. `loginScreen.spec.ts` every step of the `LoginScreen`
  and `german.spec.ts` the kit's texts in German.
- **Package tests** (`*.test.ts`, Vitest) import the package only by its
  name and call every export that is not a component: the MSW loader
  and `handlersOf` (`mockApi.test.ts`), `setupMockApi` (`vitest.test.ts`),
  MSW's worker in a Vite build (`storybook.test.ts`), the Playwright
  config (`playwright.test.ts`), a build of an app with the browser entries
  and none of the optional peers installed (`optionalPeers.test.ts`), the example
  configuration (`moduleConfiguration.test.ts`, also at type level), every
  check of the host (`checks.test.ts`), the rules of plugins and conflicts
  (`pluginRules.test.ts`), mounting pages (`createModulePagesRoute.test.ts`,
  `modulePagesRouter.test.ts`), the platform object, `fetch` (against MSW),
  the event stream, the event bus and the listeners of the example
  configuration (`events.test.ts`, `eventBus.test.ts`,
  `listeners.test.ts`), the test platform (`testPlatform.test.ts`) and the
  hooks outside a provider (`hooks.test.tsx`), and `cn`, `toast`, the variants and
  the completeness of the translations (`components/exports.test.ts`). The tests of `/build`
  (`build*.test.ts`) build sample modules: what the build emits and fixes,
  that it fails for a second exposed file, a bundled singleton (nested and
  linked; a tree-shaken copy passes), changed shared options and a file
  without a content hash, and the CORS headers of the development server.
  `buildDevHost.test.ts` starts the development server of a sample module
  with its development host and opens the host page in Chromium: the module
  through Module Federation, its page, navigation and a plugin for another
  module's extension point, the settings kept across reloads, and the module
  off without its permission.

The smoke test of `@fundusstack/build` builds a sample module with this
preset and loads the same build in a sample host behind a proxy path and
from `http://localhost:<port>`.
