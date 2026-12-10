# @funduslabs/module-sdk

The module contract of the Fundus host `module-platform` and every product
remote `module-<slug>`
(ADR G-0016 §4;
ADR G-0011 §4, §10).
A module talks to the platform only through this package. It is a strict
singleton: the host provides it, remotes never bundle a copy
(`@funduslabs/build`).

| Export                                                                                                                                                                                                                                                                          | Purpose                                                                                                             |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `defineRoutes(createRoutes, { translations })`                                                                                                                                                                                                                                  | The default export of a remote's `./routes`                                                                         |
| `usePlatform()`                                                                                                                                                                                                                                                                 | The platform object in components                                                                                   |
| `useEvents(type, handler)`                                                                                                                                                                                                                                                      | `usePlatform().useEvents(type, handler)`                                                                            |
| `useRequestedAction(action, onRequest)`                                                                                                                                                                                                                                         | Answers a command of the command menu (`?action=<action>`) once                                                     |
| `PLATFORM_SLOTS`, `PlatformSlot`                                                                                                                                                                                                                                                | The slots `module-platform` offers (`platform.home.widgets`); fills of them set `targetVersion` to a platform range |
| `SUPPORTED_LANGUAGES`, `isLanguage`, `Language`                                                                                                                                                                                                                                 | `en` and `de`                                                                                                       |
| `ModuleRouterContext`, `ModuleParentRoute`                                                                                                                                                                                                                                      | `context.platform` and `context.queryClient` in loaders; the route `createRoutes` receives                          |
| `ModuleRoutes`, `CreateModuleRoutes`, `DefineRoutesOptions`, `ModuleTranslations`, `TranslationResource`, `TranslationSource`                                                                                                                                                   | Types of `defineRoutes`                                                                                             |
| `Platform`, `PlatformPrincipal`, `PlatformTenant`, `PlatformProduct`, `PlatformPermissions`, `PlatformFetch`, `UseEvents`, `PlatformEventHandler`, `PlatformNotifications`, `PlatformToast`, `ToastTone`, `PlatformI18n`, `TranslateFunction`, `TranslationValues`, `DateInput` | Types of the platform object                                                                                        |
| `createPlatform`, `CreatePlatformInput`                                                                                                                                                                                                                                         | Host: the platform object of one product                                                                            |
| `createModuleRoute`, `CreateModuleRouteInput`, `isModuleRoutes`                                                                                                                                                                                                                 | Host: the `/<slug>` route with the module's routes                                                                  |
| `createEventStream`, `CreateEventStreamOptions`, `PlatformEventStream`                                                                                                                                                                                                          | Host: the realtime channel of the page                                                                              |
| `createPlatformFetch`, `CreatePlatformFetchOptions`                                                                                                                                                                                                                             | Host: the `fetch` of a platform object                                                                              |
| `isOwnOriginPath`                                                                                                                                                                                                                                                               | Host: whether a path stays on the page's own origin (return targets)                                                |
| `PlatformProvider`, `PlatformProviderProps`                                                                                                                                                                                                                                     | Host: gives components their platform object                                                                        |

`@funduslabs/module-sdk/testing`:

| Export                                                                         | Purpose                                                         |
| ------------------------------------------------------------------------------ | --------------------------------------------------------------- |
| `createTestPlatform`, `CreateTestPlatformOptions`, `TestPlatform`, `TestEvent` | A platform object with recorded toasts and requests, and `emit` |
| `TestPlatformProvider`, `TestPlatformProviderProps`                            | Renders module components without the host                      |

See [Tests and stories](#tests-and-stories).

## A product's `./routes`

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
  useEvents("mcp_gateway.server_approved", () => void refetch());
  // …
  return permissions.has("mcp_gateway.approve_servers") ? <ApproveButton /> : null;
}

// SDKs take the platform's fetch as their transport (ADR G-0012 §11.3).
const client = createPlatformClient({ platformUrl: location.origin, transport: moduleFetch(platform.fetch) });
```

| Member          | What it is                                                                                                                                                                      |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `principal`     | `{ id, type, displayName }` of the signed-in user; no email address or token                                                                                                    |
| `tenant`        | `{ id, name }`                                                                                                                                                                  |
| `product`       | `{ slug, namespace, version }` of the calling module                                                                                                                            |
| `permissions`   | `has(permission)` for tenant-wide permissions (`mcp_gateway.approve_servers`); hiding only, the service enforces                                                                |
| `fetch`         | Relative paths of the tenant origin only, session cookie, `x-request-id` and `traceparent`, no redirects, no `Authorization` or `Cookie` header; errors thrown as `FundusError` |
| `useEvents`     | `useEvents(type, handler)` for one event type or a `<event_prefix>.*` wildcard while the component is mounted; may miss events, refetch through the API                         |
| `notifications` | `toast({ title, description?, tone? })`, tones `neutral`, `info`, `success`, `warning`, `danger`                                                                                |
| `i18n`          | `t(key, values?)` in the product's namespace, `language`, `formatDate`, `formatNumber`, `formatRelativeTime`                                                                    |

`fetch` turns an error answer into `FundusError` with the `code` and `detail`
of the first JSON:API error object, the status, every error object in
`details.errors` and the seconds of `Retry-After` in `details.retryAfter`; an answer without an error document gets the code of its
status and a translated message, a platform it cannot reach `unavailable`
(`503`). `@funduslabs/platform-sdk` passes these errors through unchanged.

### Commands

The host's command menu (⌘K or Ctrl+K) lists the product's navigation and
the `commands` of its manifest. A command opens a page of the product with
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
workers, change the document outside their outlet or add global CSS
(ADR G-0016 §4).

## The host

`module-platform` builds one platform object per product after it loaded the
product's `./routes`, and mounts the routes below `/<slug>`:

```tsx
import { createEventStream, createModuleRoute, createPlatform, isModuleRoutes } from "@funduslabs/module-sdk";
import { toast } from "@funduslabs/ui";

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

- `createModuleRoute` refuses an export that is not a `defineRoutes` result of
  the shared SDK (a remote with its own copy) and any route, at any depth,
  that is not below the product route. It puts the platform into the router
  context and renders the children in a `PlatformProvider`.
- `createEventStream` keeps one `EventSource` on
  `GET /api/platform/v1/events?types=…` for the types all mounted components
  subscribed to, reopens it when that set changes, and drops events of any
  other tenant. A message from another origin (after a redirect) closes the
  connection. `close()` it on sign-out or a change of tenant.
- The host helpers are in the root entry on purpose: a host provides the
  shared singleton only when its build imports `@funduslabs/module-sdk`.
- On sign-out, a change of tenant or principal, and on license or access
  events, the host builds the router, the query cache and every platform
  object again (G-0016 §4.4).

## Tests and stories

`@funduslabs/module-sdk/testing` renders module components without the host:

```tsx
import { createTestPlatform, TestPlatformProvider } from "@funduslabs/module-sdk/testing";
import en from "../locales/en.json";

const test = createTestPlatform({
  permissions: ["mcp_gateway.approve_servers"],
  translations: { en },
  fetch: (request) => Response.json({ data: [] }),
});
render(
  <TestPlatformProvider platform={test.platform}>
    <ServerList />
  </TestPlatformProvider>,
);
act(() => void test.emit({ type: "mcp_gateway.server_approved", data: { serverId: "srv_1" } }));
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

`pnpm test` covers `defineRoutes`, the platform object, `fetch`, the event
stream, the React hooks and mounting routes in a TanStack Router. The smoke
test of `@funduslabs/build` builds a sample remote that uses this package
and loads it in a sample host.
