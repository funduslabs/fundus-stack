import {
  createEventStream,
  createModuleRoute,
  createPlatform,
  isModuleRoutes,
} from "@funduslabs/module-sdk/host";
// Module Federation provides only the singletons the host's build imports:
// the host imports the root entry of the SDK, not only its `/host` entry.
import "@funduslabs/module-sdk";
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
    fundusSmoke?: { mounted: true } | { error: string };
  }
}

/**
 * Sample of `module-platform`: after login it registers a remote, loads its
 * `./routes`, builds the product's platform object and route, and starts the
 * router, as the host does.
 */
async function start() {
  registerRemotes([{ name: "fundus_sample", entry: "/_modules/sample/1.0.0/mf-manifest.json" }]);
  const remote = await loadRemote<{ default: unknown }>("fundus_sample/routes");
  // Only a defineRoutes result of the shared module-sdk passes: a copy would fail here.
  if (!isModuleRoutes(remote?.default)) throw new Error("fundus_sample/routes is not a defineRoutes result.");
  const platform = await createPlatform({
    principal: { id: "usr_1", type: "user", displayName: "Ada" },
    tenant: { id: "ten_1", name: "Acme" },
    product: { slug: "sample", version: "1.0.0" },
    permissions: ["sample.use"],
    language: "de",
    translations: remote.default.translations,
    events: createEventStream({ tenantId: "ten_1" }),
    toast: () => {},
  });
  const rootRoute = createRootRouteWithContext<{ queryClient: QueryClient }>()({ component: Outlet });
  const productRoute = createModuleRoute({ parentRoute: rootRoute, routes: remote.default, platform });
  const router = createRouter({
    routeTree: rootRoute.addChildren([productRoute]),
    history: createMemoryHistory({ initialEntries: ["/sample"] }),
    context: { queryClient: new QueryClient() },
  });
  createRoot(document.querySelector("#root")!).render(<RouterProvider router={router} />);
  window.fundusSmoke = { mounted: true };
}

start().catch((error: unknown) => {
  window.fundusSmoke = { error: String(error) };
});
