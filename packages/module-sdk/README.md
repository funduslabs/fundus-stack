# @fundusstack/module-sdk

The module contract of the Fundus host `app-platform` and every module
`module-<slug>`.
A module talks to the platform only through this package. It is a strict
singleton: the host provides it, modules never bundle a copy
(`@fundusstack/module-sdk/build`).

## Getting started: a module of your own

Everything a module needs is in this package; no repository of the
platform and no tenant is needed to develop one. A customer module's slug
starts with `x-`.

The packages are restricted on npm: reading them needs a token of the npm
organisation `fundusstack`, which Fundus gives you. In `.npmrc`:

```ini
@fundusstack:registry=https://registry.npmjs.org/
//registry.npmjs.org/:_authToken=${NODE_AUTH_TOKEN}
```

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

| Export                                                                                                                                                                                       | Purpose                                                                                                                                                                                                                                                                                                                     |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `defineModule(module)`, `IModule`, `IModuleListener`                                                                                                                                         | The module configuration, the default export of a module's `./module`                                                                                                                                                                                                                                                       |
| `defineExtensionPoint(definition)`, `IExtensionPoint`, `IExtensionPointKind`                                                                                                                 | An extension point of kind `component`, `value` or `meta`                                                                                                                                                                                                                                                                   |
| `definePlugin(extensionPoint, plugin)`, `IPlugin`, `IPluginInput`                                                                                                                            | A plugin, typed from its extension point                                                                                                                                                                                                                                                                                    |
| `usePlugin(extensionPoint)`, `IUsedPlugin`, `IUsePluginResult`, `IPluginModule`                                                                                                              | The enabled plugins of an extension point                                                                                                                                                                                                                                                                                   |
| `localizedText`, `type<T>()`, `IType`, `IStandardSchema`                                                                                                                                     | Helpers of extension points: a text in every language, a type for TypeScript only, the Standard Schema type                                                                                                                                                                                                                 |
| `platformRoutes`, `platformNavigationItems`, `platformCommands`, `platformHomeWidgets`, `platformOrganizationSettingsSections`, `platformUrlSources`, `platformTours`, `ICreateModuleRoutes` | The extension points of the host                                                                                                                                                                                                                                                                                            |
| `IIsEnabled`, `IIsEnabledContext`, `IMetaInputOf`, `IMetaOutputOf`, `IPropsOf`, `IValueOf`                                                                                                   | Types of `isEnabled` and of extension points                                                                                                                                                                                                                                                                                |
| `usePlatform()`                                                                                                                                                                              | The platform object in components                                                                                                                                                                                                                                                                                           |
| `defineEvent(definition)`, `serverEvent<Data>(type)`, `on(event, load)`, `IEvent`, `IEventDirection`, `IServerEvent`, `IServerEventEnvelope`, `IBusEvent`, `IPayloadOf`, `IListenerHandler`  | Events: a browser event, an event type of the realtime channel, a listener of a module                                                                                                                                                                                                                                      |
| `usePublish()`, `useEvent(event, handler)`, `IPublish`, `IEventHandler`                                                                                                                      | Publish browser events as the calling module; receive events while mounted                                                                                                                                                                                                                                                  |
| `useLanguage()`, `useTheme()`, `ITheme`                                                                                                                                                      | The language and theme of the user, updated when they change                                                                                                                                                                                                                                                                |
| `useFeature(name)`, `IFeature`                                                                                                                                                               | Whether a feature that is off in demos is available: `on`, `off` with the `contactUrl` for `FeatureOffInDemo` of `@fundusstack/ui`, or `unknown`, see [the guide](../../.docs/demo-features.md); `off` also has `onContact` for `FeatureOffInDemo`, which reports a click on "Talk to us" if the installation wants to know |
| `useRequestedAction(action, onRequest)`                                                                                                                                                      | Answers a command of the command menu (`?action=<action>`) once                                                                                                                                                                                                                                                             |
| `SecretField`, `ISecretFieldProps`                                                                                                                                                           | The field for a reference to a secret of the platform, see [The secret field](#the-secret-field)                                                                                                                                                                                                                            |
| `UrlField`, `IUrlFieldProps`, `useUrlSource(url)`, `IUrlSourceSummary`                                                                                                                       | The field for the URL of a customer's system, see [The URL field](#the-url-field)                                                                                                                                                                                                                                           |
| `ILoadUrlSource`, `ILoadUrlSourceArgs`, `IUrlSourceContent`                                                                                                                                  | Types of a plugin of `platformUrlSources`                                                                                                                                                                                                                                                                                   |
| `SUPPORTED_LANGUAGES`, `isLanguage`, `Language`                                                                                                                                              | `en` and `de`                                                                                                                                                                                                                                                                                                               |
| `ModuleRouterContext`, `ModuleParentRoute`                                                                                                                                                   | `context.platform` and `context.queryClient` in loaders; the route the pages get                                                                                                                                                                                                                                            |
| `Platform`, `PlatformPrincipal`, `PlatformTenant`, `PlatformModule`, `PlatformPermissions`, `PlatformFetch`, `PlatformNotifications`, `PlatformToast`, `ToastTone`                           | Types of the platform object                                                                                                                                                                                                                                                                                                |

`@fundusstack/module-sdk/host` (only the host `app-platform`):

| Export                                                                                                                                                                                | Purpose                                                            |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `createPluginRegistry(args)`, `ICreatePluginRegistryArgs`, `IPluginRegistry`, `IPluginRegistryContext`, `IRegisterModuleArgs`, `IPluginSource`, `IResolvedPlugin`, `IPluginFallbacks` | Checks modules, keeps their plugins and runs `isEnabled` again     |
| `IPluginProblem`, `IPluginProblemKind`                                                                                                                                                | The result of a failed check, with its reason                      |
| `PluginRegistryProvider`, `IPluginRegistryProviderProps`                                                                                                                              | Gives `usePlugin` the registry                                     |
| `PLATFORM_EXTENSION_POINTS`                                                                                                                                                           | The extension points of the host, the default of the registry      |
| `SDK_VERSION`                                                                                                                                                                         | The version of this SDK: the platform version of the host          |
| `createModulePagesRoute(args)`, `ICreateModulePagesRouteArgs`                                                                                                                         | The `/<slug>` route with the pages of a module                     |
| `createPlatform`, `CreatePlatformInput`                                                                                                                                               | The platform object of one module, with copied or live permissions |
| `createPlatformRuntime`, `ICreatePlatformRuntimeArgs`, `IPlatformRuntime`, `PlatformRuntimeProvider`, `IPlatformRuntimeProviderProps`                                                 | The event bus, language and theme every module of the page shares  |
| `usePlatformRuntime()`                                                                                                                                                                | What the page shares with its modules, such as the demo mode       |
| `createEventBus`, `ICreateEventBusArgs`, `IEventBus`, `IListenArgs`, `IServerEventSource`                                                                                             | The event bus on its own                                           |
| `createPreferencesStore`, `IPreferences`, `IPreferencesStore`                                                                                                                         | The language and theme on their own                                |
| `createEventStream`, `CreateEventStreamOptions`, `PlatformEventStream`, `PlatformEventHandler`                                                                                        | The realtime channel of the page                                   |
| `createPlatformFetch`, `CreatePlatformFetchOptions`                                                                                                                                   | The `fetch` of a platform object                                   |
| `isOwnOriginPath`                                                                                                                                                                     | Whether a path stays on the page's own origin (return targets)     |
| `PlatformProvider`, `PlatformProviderProps`                                                                                                                                           | Gives components their platform object                             |

`@fundusstack/module-sdk/build` (the build of every module, in Node.js):

| Export                                                                            | Purpose                                                                                                             |
| --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `defineModuleConfig(args, config?)`, `IDefineModuleConfigArgs`, `IDevHostOptions` | The Rsbuild configuration of a module and its development host, see [The build of a module](#the-build-of-a-module) |
| `SHARED_SINGLETONS`, `ISharedSingletonPackage`                                    | The strict singletons and the import paths shared with them                                                         |

`@fundusstack/module-sdk/testing` (tests and stories of every module):

| Export                                                                                                                                 | Purpose                                                                                               |
| -------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `createTestPlatform(args)`, `ICreateTestPlatformArgs`, `ITestPlatform`, `ITestEvent`, `ITestPublishedEvent`, `ITestModuleRegistration` | A fake platform: user, tenant, changing permissions, event bus, plugins, recorded toasts and requests |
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

| Export                                                                        | Purpose                                                                        |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `defineModuleTestConfig(args)`, `IDefineModuleTestConfigArgs`, `MODULE_TESTS` | Playwright config: `test/**/*.spec.ts` in Chromium against the built Storybook |
| `test`, `expect`, `openStory(page, id)`                                       | A module test: open a story; errors and unmocked requests fail                 |
| `expectAccessible(page, options)`, `IExpectAccessibleOptions`                 | Check the open story with axe-core for WCAG 2.2 AA                             |
| `updateStoryArgs(page, args)`, `storyArgCalls(page, name)`                    | Rerender the open story with new args; read the calls of an arg of `fn()`      |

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
// apps/module-mcp-gateway/src/module.ts
import {
  defineModule,
  definePlugin,
  on,
  platformNavigationItems,
  platformRoutes,
} from "@fundusstack/module-sdk";
import { handoffOpened } from "@fundusstack/handoff-contracts";
import { serverTabs } from "@fundusstack/mcp-gateway-contracts";

export default defineModule({
  slug: "mcp-gateway",
  version: "1.4.0",
  isEnabled: ({ permissions }) => permissions.has("mcp-gateway.use"),
  extensionPoints: [serverTabs],
  plugins: [
    definePlugin(platformRoutes, {
      load: () => import("./routes/moduleRoutes.ts").then((file) => file.moduleRoutes),
    }),
    definePlugin(platformNavigationItems, {
      order: 10,
      isEnabled: ({ permissions }) => permissions.has("mcp-gateway.approve_servers"),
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
- `listeners` takes the listeners of `on`: they receive their event from
  startup on, also while none of the module's pages is open (see
  [Events](#events)).

### Extension points and plugins

```ts
// packages/mcp-gateway-contracts/src/extensionPoints/serverTabs.ts
import { defineExtensionPoint, localizedText, type } from "@fundusstack/module-sdk";
import { z } from "zod";

export const serverTabs = defineExtensionPoint({
  id: "mcp-gateway.server.tabs", // starts with the slug of the owner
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

| Export                                 | Id                                        | Kind        | A plugin provides                                                                                                              |
| -------------------------------------- | ----------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `platformRoutes`                       | `platform.routes`                         | `value`     | `load` with `(parentRoute) => routes`, mounted below `/<slug>`                                                                 |
| `platformNavigationItems`              | `platform.navigation.items`               | `meta`      | `{ label, icon, path }`, `path` relative to `/<slug>`                                                                          |
| `platformCommands`                     | `platform.command-menu.commands`          | `meta`      | `{ label, icon, path, action?, keywords? }` for the command menu                                                               |
| `platformHomeWidgets`                  | `platform.home.widgets`                   | `component` | `load` with a card on the home page, without props                                                                             |
| `platformOrganizationSettingsSections` | `platform.organization-settings.sections` | `component` | `{ title }` and `load` with a section of the organization settings, without props                                              |
| `platformUrlSources`                   | `platform.url-sources`                    | `value`     | `{ title, isClientCertificateRequired? }` and `load` with a function that loads addresses, see [The URL field](#the-url-field) |
| `platformTours`                        | `platform.tours`                          | `meta`      | `{ title, description, path, action? }` of a guided tour, see [Tours](#tours)                                                  |

The pages of `platformRoutes` are created below the route the host passes:

```ts
// apps/module-mcp-gateway/src/routes/moduleRoutes.ts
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
// apps/module-mcp-gateway/rsbuild.config.ts
import { defineModuleConfig } from "@fundusstack/module-sdk/build";

export default defineModuleConfig({ slug: "mcp-gateway", module: "./src/module.ts" });
```

`@rsbuild/core` is an optional peer dependency: only the build of a module
needs it. The preset fixes what every module has in common:

| Setting     | Value                                                                                                                                       |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Remote name | `fundus_<slug>` with `-` replaced by `_` (`fundus_mcp_gateway`, `fundus_x_invoices`); `platform` is reserved                                |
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
  return permissions.has("mcp-gateway.approve_servers") ? <ApproveButton /> : null;
}

// SDKs take the platform's fetch as their transport.
const client = createPlatformClient({ platformUrl: location.origin, transport: moduleFetch(platform.fetch) });
```

| Member          | What it is                                                                                                                                                      |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `principal`     | `{ id, type, displayName }` of the signed-in user; no email address or token                                                                                    |
| `tenant`        | `{ id, name }`                                                                                                                                                  |
| `module`        | `{ slug, name, version }` of the calling module                                                                                                                 |
| `permissions`   | `has(permission)` for tenant-wide permissions (`mcp-gateway.approve_servers`); hiding only, the service enforces                                                |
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
It is built from the secret components of `@fundusstack/ui` and reads the
platform API with `usePlatform().fetch`.

```tsx
import { SecretField } from "@fundusstack/module-sdk";
import { Field } from "@fundusstack/ui";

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
- The chip links to the secret in the host, `/secrets?reference=<reference>`,
  when the secret resolves, so when the user may list it.
- The picker lists only secrets the user may `use` and the folders that lead
  to them. The search goes over every folder of the internal store from two
  characters on; a single character finds the secrets of the open folder.
- Inside a folder that a secret source backs, the picker goes through the
  source level by level, as it answers now (`secret-entries`). What no
  reference can name shows as "Not bindable" and can be neither chosen nor
  opened. When the source does not answer or refuses the platform, the picker
  says so. The search covers the open level of a source, not the whole source.
- "Create new secret here" shows only in a folder of the internal store the
  user may also `write` to. The new secret is selected at once. Its value goes to the platform and
  is not kept in the page.
- In a demo, where the platform stores no secrets (`platform.store_secrets`), the explanation and "Talk to us"
  stand in place of the form of a new secret. Existing ones can still be chosen.
- The last five references a user chose are kept in this browser
  (`localStorage`, per tenant and user) and offered again while the user may
  use them.
- It needs a `QueryClientProvider` and the stylesheet of `@fundusstack/ui`,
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
import { Field } from "@fundusstack/ui";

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
- It needs a `QueryClientProvider` and the stylesheet of `@fundusstack/ui`,
  which the host provides.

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
const exported = await loadRemote<{ default: unknown }>("fundus_mcp_gateway/module");
const platform = createPlatform({
  principal: session.principal, // only id, type and displayName are copied
  tenant: session.tenant,
  module: { slug: "mcp-gateway", name: "MCP Gateway", version: "1.4.0" },
  permissions: { has: (permission) => current.has(permission) }, // asked on every check
  toast: ({ title, description, tone }) => showToast(title, description, tone),
});
await registry.register({
  module: exported?.default,
  slug: "mcp-gateway",
  name: "MCP Gateway",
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

## Tests and stories

`@fundusstack/module-sdk/testing` runs a module without the host, the
platform or a sign-in: a fake platform with the host's checks for tests,
and story helpers that mount the module configuration as the host does.

```tsx
import { createTestPlatform, TestPlatformProvider } from "@fundusstack/module-sdk/testing";
import module from "../src/module.ts";

const test = createTestPlatform({
  module: { slug: "mcp-gateway" },
  permissions: ["mcp-gateway.use"],
  language: "de",
  fetch: (request) => Response.json({ data: [] }),
});
await test.register(module); // the checks of the host; its plugins and listeners run
render(
  <TestPlatformProvider platform={test}>
    <ServerList />
  </TestPlatformProvider>,
);
act(() => test.setPermissions(["mcp-gateway.use", "mcp-gateway.approve_servers"])); // isEnabled runs again
act(() => test.publish(handoffOpened, { handoffId: "hnd_1" })); // as its owner
act(() => void test.emit({ type: "mcp-gateway.server.approved", data: { serverId: "srv_1" } }));
act(() => test.setTheme("dark")); // useTheme() renders again
expect(test.published).toContainEqual({
  publisher: "mcp-gateway",
  event: "handoff.open_requested",
  payload: { handoffId: "hnd_1" },
});
expect(test.toasts).toEqual([{ title: "Approved", tone: "success" }]);
expect(test.requests.map((request) => request.url)).toContain(
  `${location.origin}/api/mcp-gateway/v1/servers`,
);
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
import { ModuleRouteStory, PluginStory } from "@fundusstack/module-sdk/testing";
import { serverTabs } from "@fundusstack/mcp-gateway-contracts";
import module from "./module.ts";

export const Approvals: Story = {
  render: () => <ModuleRouteStory module={module} path="/approvals" permissions={["mcp-gateway.use"]} />,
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
import { mockApiLoader } from "@fundusstack/module-sdk/testing";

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
      handlers: { gateway: [http.all("*/api/mcp-gateway/*", () => new HttpResponse(null, { status: 503 }))] },
    },
  },
};
```

- Every story starts with only its own handlers. A request below `/api/`
  that no handler answers is a warning in Storybook and fails in Vitest.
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
- `updateStoryArgs` rerenders the open story with new args, as Storybook's
  controls do; `storyArgCalls` returns the calls of an arg of `fn()` from
  `storybook/test` since the last render.
- `test` fails a test whose page throws an uncaught error or sends a
  request below `/api/` that no handler of the story answers.

## Tests of this package

```bash
pnpm storybook                                        # http://localhost:6007
pnpm --filter @fundusstack/module-sdk test            # package tests (Vitest)
pnpm test:modules --filter=@fundusstack/module-sdk    # module tests (Playwright against the built Storybook)
```

The tests are in `test/` (policy 06).

Every exported React component (`PlatformProvider`, `PlatformRuntimeProvider`,
`PluginRegistryProvider`, `TestPlatformProvider`, `ModuleRouteStory`,
`PluginStory`, `DevHost`, `SecretField`, `UrlField`) has stories in the `*.stories.tsx` next to the file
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
  (`devHost.spec.ts`).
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
  hooks outside a provider (`hooks.test.tsx`). The tests of `/build`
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
