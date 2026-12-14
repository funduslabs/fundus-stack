# @funduslabs/module-sdk

The module contract of the Fundus host `app-platform` and every module
`module-<slug>`.
A module talks to the platform only through this package. It is a strict
singleton: the host provides it, modules never bundle a copy
(`@funduslabs/module-sdk/build`).

`@funduslabs/module-sdk` (modules and the host):

| Export                                                                                                                                                                                                                                                                          | Purpose                                                                                                     |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `defineModule(module)`, `IModule`, `IModuleListener`                                                                                                                                                                                                                            | The module configuration, the default export of a module's `./module`                                       |
| `defineExtensionPoint(definition)`, `IExtensionPoint`, `IExtensionPointKind`                                                                                                                                                                                                    | An extension point of kind `component`, `value` or `meta`                                                   |
| `definePlugin(extensionPoint, plugin)`, `IPlugin`, `IPluginInput`                                                                                                                                                                                                               | A plugin, typed from its extension point                                                                    |
| `usePlugin(extensionPoint)`, `IUsedPlugin`, `IUsePluginResult`, `IPluginModule`                                                                                                                                                                                                 | The enabled plugins of an extension point                                                                   |
| `localizedText`, `type<T>()`, `IType`, `IStandardSchema`                                                                                                                                                                                                                        | Helpers of extension points: a text in every language, a type for TypeScript only, the Standard Schema type |
| `platformRoutes`, `platformNavigationItems`, `platformCommands`, `platformHomeWidgets`, `ICreateModuleRoutes`                                                                                                                                                                   | The extension points of the host                                                                            |
| `IIsEnabled`, `IIsEnabledContext`, `IMetaInputOf`, `IMetaOutputOf`, `IPropsOf`, `IValueOf`                                                                                                                                                                                      | Types of `isEnabled` and of extension points                                                                |
| `usePlatform()`                                                                                                                                                                                                                                                                 | The platform object in components                                                                           |
| `useEvents(type, handler)`                                                                                                                                                                                                                                                      | `usePlatform().useEvents(type, handler)`                                                                    |
| `useRequestedAction(action, onRequest)`                                                                                                                                                                                                                                         | Answers a command of the command menu (`?action=<action>`) once                                             |
| `SUPPORTED_LANGUAGES`, `isLanguage`, `Language`                                                                                                                                                                                                                                 | `en` and `de`                                                                                               |
| `ModuleRouterContext`, `ModuleParentRoute`, `ModuleTranslations`, `TranslationResource`, `TranslationSource`                                                                                                                                                                    | `context.platform` and `context.queryClient` in loaders; the route the pages get; translations              |
| `Platform`, `PlatformPrincipal`, `PlatformTenant`, `PlatformProduct`, `PlatformPermissions`, `PlatformFetch`, `UseEvents`, `PlatformEventHandler`, `PlatformNotifications`, `PlatformToast`, `ToastTone`, `PlatformI18n`, `TranslateFunction`, `TranslationValues`, `DateInput` | Types of the platform object                                                                                |
| Deprecated, removed with FUN-210: `defineRoutes`, `ModuleRoutes`, `CreateModuleRoutes`, `DefineRoutesOptions`, `PLATFORM_SLOTS`, `PlatformSlot`                                                                                                                                 | The `./routes` entry and the slots of the manifest, which the host still loads                              |

`@funduslabs/module-sdk/host` (only the host `app-platform`):

| Export                                                                                                                                                                                | Purpose                                                        |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `createPluginRegistry(args)`, `ICreatePluginRegistryArgs`, `IPluginRegistry`, `IPluginRegistryContext`, `IRegisterModuleArgs`, `IPluginSource`, `IResolvedPlugin`, `IPluginFallbacks` | Checks modules, keeps their plugins and runs `isEnabled` again |
| `IPluginProblem`, `IPluginProblemKind`                                                                                                                                                | The result of a failed check, with its reason                  |
| `PluginRegistryProvider`, `IPluginRegistryProviderProps`                                                                                                                              | Gives `usePlugin` the registry                                 |
| `PLATFORM_EXTENSION_POINTS`                                                                                                                                                           | The extension points of the host, the default of the registry  |
| `createModulePagesRoute(args)`, `ICreateModulePagesRouteArgs`                                                                                                                         | The `/<slug>` route with the pages of a module                 |
| `createPlatform`, `CreatePlatformInput`                                                                                                                                               | The platform object of one product                             |
| `createEventStream`, `CreateEventStreamOptions`, `PlatformEventStream`                                                                                                                | The realtime channel of the page                               |
| `createPlatformFetch`, `CreatePlatformFetchOptions`                                                                                                                                   | The `fetch` of a platform object                               |
| `isOwnOriginPath`                                                                                                                                                                     | Whether a path stays on the page's own origin (return targets) |
| `PlatformProvider`, `PlatformProviderProps`                                                                                                                                           | Gives components their platform object                         |
| Deprecated, removed with FUN-210: `createModuleRoute`, `CreateModuleRouteInput`, `isModuleRoutes`                                                                                     | Mounting a `./routes` entry                                    |

`@funduslabs/module-sdk/build` (the build of every module, in Node.js):

| Export                                                         | Purpose                                                                                    |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `defineModuleConfig(args, config?)`, `IDefineModuleConfigArgs` | The Rsbuild configuration of a module, see [The build of a module](#the-build-of-a-module) |
| `SHARED_SINGLETONS`, `ISharedSingletonPackage`                 | The strict singletons and the import paths shared with them                                |

`@funduslabs/module-sdk/testing`:

| Export                                                                         | Purpose                                                         |
| ------------------------------------------------------------------------------ | --------------------------------------------------------------- |
| `createTestPlatform`, `CreateTestPlatformOptions`, `TestPlatform`, `TestEvent` | A platform object with recorded toasts and requests, and `emit` |
| `TestPlatformProvider`, `TestPlatformProviderProps`                            | Renders module components without the host                      |

See [Tests and stories](#tests-and-stories).

## A module's `./module`

A module exposes one object, the result of `defineModule`. Everything it
adds, its pages and navigation items included, is a plugin of an extension
point. The file imports only the module SDK and contracts packages and has
no side effect: everything expensive is behind a `load` function.

```ts
// apps/module-mcp-gateway/src/module.ts
import { defineModule, definePlugin, platformNavigationItems, platformRoutes } from "@funduslabs/module-sdk";
import { serverTabs } from "@funduslabs/mcp-gateway-contracts";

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
});
```

- `platform`, the semver range of the platform the module supports, is set
  by the build preset from the installed module SDK and never written by
  hand. The host rejects a module without it.
- `isEnabled` of the module and of every plugin is synchronous, gets
  `{ principal, tenant, permissions }`, runs again when the permissions
  change and only hides the user interface. `false` is normal; an exception
  makes the module defective.
- `listeners` takes the listeners of the event bus, which is not part of this
  package yet.

### Extension points and plugins

```ts
// packages/mcp-gateway-contracts/src/extensionPoints/serverTabs.ts
import { defineExtensionPoint, localizedText, type } from "@funduslabs/module-sdk";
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

| Export                    | Id                               | Kind        | A plugin provides                                                |
| ------------------------- | -------------------------------- | ----------- | ---------------------------------------------------------------- |
| `platformRoutes`          | `platform.routes`                | `value`     | `load` with `(parentRoute) => routes`, mounted below `/<slug>`   |
| `platformNavigationItems` | `platform.navigation.items`      | `meta`      | `{ label, icon, path }`, `path` relative to `/<slug>`            |
| `platformCommands`        | `platform.command-menu.commands` | `meta`      | `{ label, icon, path, action?, keywords? }` for the command menu |
| `platformHomeWidgets`     | `platform.home.widgets`          | `component` | `load` with a card on the home page, without props               |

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
import { defineModuleConfig } from "@funduslabs/module-sdk/build";

export default defineModuleConfig({ slug: "mcp-gateway", module: "./src/module.ts" });
```

`@rsbuild/core` is an optional peer dependency: only the build of a module
needs it. The preset fixes what every module has in common:

| Setting     | Value                                                                                                                              |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Remote name | `fundus_<slug>` with `-` replaced by `_` (`fundus_mcp_gateway`, `fundus_x_invoices`); `platform` is reserved                       |
| Exposes     | Only `./module`: the file of `module`, with the field `platform` set                                                               |
| Entry       | `mf-manifest.json` at the root of `dist/`, the only file without a content hash; no HTML page, entries of `config` are replaced    |
| File names  | A content hash in every other file name, the remote entry included, in every mode; the statistics of Module Federation are dropped |
| Addresses   | Relative to the entry (`assetPrefix` `auto`), so one build loads behind the module proxy and from `http://localhost:<port>`        |
| `platform`  | `^<major>.<minor>` of the installed `@funduslabs/module-sdk`, which is released in one version with the platform                   |
| Shared      | Every installed singleton with `singleton`, `strictVersion`, `import: false` and `requiredVersion` `^` the installed version       |
| Types       | No federated type generation: types stop at the module boundary                                                                    |
| Dev server  | Port 3001 or `port`, `strictPort`, no HMR or live reload; CORS headers (`GET`, `HEAD`) only for the origins in `hostOrigins`       |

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

## A product's `./routes` (deprecated)

Until the host loads modules by their module configuration (FUN-210), it
loads a product's `./routes`:

```tsx
// apps/module-mcp-gateway/src/routes.ts
import { defineRoutes } from "@funduslabs/module-sdk";
import { createRoute, lazyRouteComponent } from "@tanstack/react-router";
import en from "./locales/en.json";

export default defineRoutes(
  (parentRoute) => [
    createRoute({
      getParentRoute: () => parentRoute,
      path: "servers",
      // Hooks are not available here: loaders get the platform from the context.
      loader: ({ context }) => context.queryClient.ensureQueryData(serversQuery(context.platform)),
      component: lazyRouteComponent(() => import("./servers/ServerList.tsx")),
    }),
  ],
  { translations: { en, de: () => import("./locales/de.json") } },
);
```

- The host calls `createRoutes` once with the route it created for `/<slug>`;
  paths are relative to it. Every returned route MUST be a child of
  `parentRoute`: no root route, no layout, nothing outside `/<slug>`. The host
  refuses anything else.
- The entry stays small (route definitions, zod search schemas, lazy
  components) and has no side effects when it is imported.
- `ModuleParentRoute` types the context (`context.platform`), not the path:
  the module does not know its `/<slug>` at build time, so navigate with
  relative paths (`<Link from={route.fullPath} to="../servers">`) or the
  route objects.
- `translations` holds the resources of the product's i18n namespace (the
  slug) in English and German, inline or as lazy loaders. English is the
  fallback for missing keys. Every user-facing string is translated.

## The platform object

```tsx
import { useEvents, usePlatform } from "@funduslabs/module-sdk";
import { moduleFetch, createPlatformClient } from "@funduslabs/platform-sdk";

function ServerList() {
  const { i18n, permissions, fetch, notifications } = usePlatform();
  useEvents("mcp-gateway.server.approved", () => void refetch());
  // …
  return permissions.has("mcp-gateway.approve_servers") ? <ApproveButton /> : null;
}

// SDKs take the platform's fetch as their transport.
const client = createPlatformClient({ platformUrl: location.origin, transport: moduleFetch(platform.fetch) });
```

| Member          | What it is                                                                                                                                                                      |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `principal`     | `{ id, type, displayName }` of the signed-in user; no email address or token                                                                                                    |
| `tenant`        | `{ id, name }`                                                                                                                                                                  |
| `product`       | `{ slug, namespace, version }` of the calling module                                                                                                                            |
| `permissions`   | `has(permission)` for tenant-wide permissions (`mcp-gateway.approve_servers`); hiding only, the service enforces                                                                |
| `fetch`         | Relative paths of the tenant origin only, session cookie, `x-request-id` and `traceparent`, no redirects, no `Authorization` or `Cookie` header; errors thrown as `FundusError` |
| `useEvents`     | `useEvents(type, handler)` for one event type or a `<slug>.*` wildcard while the component is mounted; may miss events, refetch through the API                                 |
| `notifications` | `toast({ title, description?, tone? })`, tones `neutral`, `info`, `success`, `warning`, `danger`                                                                                |
| `i18n`          | `t(key, values?)` in the product's namespace, `language`, `formatDate`, `formatNumber`, `formatRelativeTime`                                                                    |

`fetch` turns an error answer into `FundusError` with the `code` and `detail`
of the first JSON:API error object, the status, every error object in
`details.errors` and the seconds of `Retry-After` in `details.retryAfter`; an answer without an error document gets the code of its
status and a translated message, a platform it cannot reach `unavailable`
(`503`). `@funduslabs/platform-sdk` passes these errors through unchanged.

### Commands

The host's command menu (⌘K or Ctrl+K) lists the product's navigation and
its commands: today the `commands` of its manifest, with FUN-210 the plugins
of `platformCommands`. A command opens a page of the product with
`?action=<action>`; the page answers it with `useRequestedAction`, which
calls the function once and removes the parameter from the address:

```tsx
import { useRequestedAction } from "@funduslabs/module-sdk";

function ServersPage() {
  const [creating, setCreating] = useState(false);
  useRequestedAction("create", () => setCreating(true));
  return <CreateServerDialog open={creating} onOpenChange={setCreating} />;
}
```

Modules MUST NOT read or write cookies, `localStorage`, `sessionStorage`,
IndexedDB or tokens, call `window.fetch`, open connections, register service
workers, change the document outside their outlet or add global CSS.

## The host

`@funduslabs/module-sdk/host` is for `app-platform` only. The host checks
every module configuration it loaded, in a registry of plugins:

```tsx
import { createPluginRegistry, PluginRegistryProvider } from "@funduslabs/module-sdk/host";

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

Until FUN-210 the host loads every product's `./routes` instead:

```tsx
import {
  createEventStream,
  createModuleRoute,
  createPlatform,
  isModuleRoutes,
} from "@funduslabs/module-sdk/host";

const events = createEventStream({ tenantId: session.tenant.id }); // one per page
const remote = await loadRemote<{ default: unknown }>("fundus_mcp_gateway/routes");
if (!isModuleRoutes(remote?.default)) throw new Error("not a module");
const platform = await createPlatform({
  principal: session.principal, // only id, type and displayName are copied
  tenant: session.tenant,
  product: { slug: "mcp-gateway", version: "1.4.0" },
  permissions: session.permissions,
  language: session.language,
  translations: remote.default.translations,
  events,
  toast: ({ title, description, tone }) => showToast(title, description, tone),
});
layoutRoute.addChildren([createModuleRoute({ parentRoute: layoutRoute, routes: remote.default, platform })]);
```

- `createModuleRoute` (deprecated) refuses an export that is not a
  `defineRoutes` result of the shared SDK (a remote with its own copy) and
  mounts its routes with `createModulePagesRoute`.
- `createEventStream` keeps one `EventSource` on
  `GET /api/platform/v1/events?types=…` for the types all mounted components
  subscribed to, reopens it when that set changes, and drops events of any
  other tenant. A message from another origin (after a redirect) closes the
  connection. `close()` it on sign-out or a change of tenant.
- A host provides the shared singleton only when its build imports the root
  entry `@funduslabs/module-sdk`, not only `/host`. Both entries share one
  instance of the SDK's state in the host's build.
- On sign-out, a change of tenant or principal, and on product or access
  events, the host builds the router, the query cache and every platform
  object again (G-0016 §4.4).

## Tests and stories

`@funduslabs/module-sdk/testing` renders module components without the host:

```tsx
import { createTestPlatform, TestPlatformProvider } from "@funduslabs/module-sdk/testing";
import en from "../locales/en.json";

const test = createTestPlatform({
  permissions: ["mcp-gateway.approve_servers"],
  translations: { en },
  fetch: (request) => Response.json({ data: [] }),
});
render(
  <TestPlatformProvider platform={test.platform}>
    <ServerList />
  </TestPlatformProvider>,
);
act(() => void test.emit({ type: "mcp-gateway.server.approved", data: { serverId: "srv_1" } }));
expect(test.toasts).toEqual([{ title: "Approved", tone: "success" }]);
expect(test.requests.map((request) => request.url)).toContain(
  `${location.origin}/api/mcp-gateway/v1/servers`,
);

// Storybook: a decorator
export const decorators = [
  (Story) => (
    <TestPlatformProvider translations={{ en }}>
      <Story />
    </TestPlatformProvider>
  ),
];
```

The test platform has a test user (`usr_test`) in a test tenant (`ten_test`),
product `sample` unless given, no permissions unless given, and applies the
host's `fetch` rules; without a `fetch` handler every request answers `404`.

## Tests of this package

The package tests in `test/` import the package only by its name. They cover
every export that is not a component: the example configuration of the vault
note _Module SDK_ (`moduleConfiguration.test.tsx`, also at type level), every
check of the host (`checks.test.ts`), the rules of plugins and conflicts
(`pluginRules.test.ts`), `usePlugin` (`usePlugin.test.tsx`), mounting pages
(`createModulePagesRoute.test.tsx`), `defineRoutes`, the platform object,
`fetch`, the event stream and the React hooks. The tests of `/build`
(`build*.test.ts`) build sample modules: what the build emits and fixes,
that it fails for a second exposed file, a bundled singleton (nested and
linked; a tree-shaken copy passes), changed shared options and a file
without a content hash, and the CORS headers of the development server.
The smoke test of `@funduslabs/build` builds a sample module with this
preset and loads the same build in a sample host behind a proxy path and
from `http://localhost:<port>`.
