import {
  createEventStream,
  createModulePagesRoute,
  createPlatform,
  createPlatformRuntime,
  createPluginRegistry,
  PlatformRuntimeProvider,
} from "@fundusstack/module-sdk/host";
// Module Federation provides only the singletons the host's build imports:
// the host imports the root entry of the SDK and its components, not only its `/host` entry.
import { platformRoutes } from "@fundusstack/module-sdk";
import { Toaster } from "@fundusstack/module-sdk/components";
import { loadRemote, registerRemotes } from "@module-federation/enhanced/runtime";
import { QueryClient } from "@tanstack/react-query";
import {
  createMemoryHistory,
  createRootRouteWithContext,
  createRouter,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router";
import { createRoot } from "react-dom/client";

declare global {
  interface Window {
    fundusSmoke?: { mounted: true; platform: string | undefined } | { error: string };
  }
}

const USER = {
  principal: { id: "usr_1", type: "user", displayName: "Ada" },
  tenant: { id: "ten_1", name: "Acme" },
  permissions: ["sample.use"],
} as const;

/**
 * Sample of `app-platform`: it loads the module configuration `./module`
 * of the entry in `?entry=`, checks it against the platform version in
 * `?platform=`, mounts the pages of its plugins of `platformRoutes` and starts
 * the router.
 */
async function start() {
  const query = new URLSearchParams(location.search);
  registerRemotes([{ name: "fundus_sample", entry: query.get("entry") ?? "" }]);
  const exposed = await loadRemote<{ default: unknown }>("fundus_sample/module");
  const runtime = createPlatformRuntime({
    server: createEventStream({ tenantId: USER.tenant.id }),
    language: "en",
    theme: "dark",
  });
  const platform = createPlatform({
    ...USER,
    module: { slug: "sample", name: "Sample", version: "1.0.0" },
    toast: () => {},
  });
  const registry = createPluginRegistry({
    platformVersion: query.get("platform") ?? "",
    context: USER,
    bus: runtime.bus,
  });
  const registered = await registry.register({
    module: exposed?.default,
    slug: "sample",
    name: "Sample",
    position: 0,
    platform,
  });
  if (!registered.isOk) throw new Error(registered.error.reason);
  const pages = await Promise.all(registry.resolve(platformRoutes).map(async ({ load }) => load?.()));
  const rootRoute = createRootRouteWithContext<{ queryClient: QueryClient }>()({ component: Outlet });
  const moduleRoute = createModulePagesRoute({ parentRoute: rootRoute, platform, pages });
  if (!moduleRoute.isOk) throw moduleRoute.error;
  const router = createRouter({
    routeTree: rootRoute.addChildren([moduleRoute.value]),
    history: createMemoryHistory({ initialEntries: ["/sample"] }),
    context: { queryClient: new QueryClient() },
  });
  const root = document.querySelector("#root");
  if (root === null) throw new Error("The page has no #root element.");
  createRoot(root).render(
    <PlatformRuntimeProvider runtime={runtime}>
      <RouterProvider router={router} />
      <Toaster />
    </PlatformRuntimeProvider>,
  );
  window.fundusSmoke = { mounted: true, platform: registered.value.platform };
}

start().catch((error: unknown) => {
  window.fundusSmoke = { error: String(error) };
});
