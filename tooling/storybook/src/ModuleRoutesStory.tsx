import type { ModuleRoutes } from "@fundusstack/module-sdk";
import { createModuleRoute, PlatformRuntimeProvider } from "@fundusstack/module-sdk/host";
import {
  createTestPlatform,
  type ICreateTestPlatformArgs,
  type ITestPlatform,
} from "@fundusstack/module-sdk/testing";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  type AnyRouter,
  createMemoryHistory,
  createRootRouteWithContext,
  createRouter,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router";
import { useState, type JSX } from "react";

export type ModuleStoryRouterOptions = Omit<ICreateTestPlatformArgs, "module"> & {
  /** The default export of the module's `./routes`. */
  readonly routes: ModuleRoutes;
  /** The module the routes belong to; they are mounted below `/<slug>`. */
  readonly module: { readonly slug: string; readonly name?: string; readonly version?: string };
  /**
   * Where the router starts, below `/<slug>` and with search parameters
   * (`/servers?status=blocked`); the module's start page by default.
   */
  readonly path?: string;
};

/**
 * A router with a module's routes mounted below `/<slug>` as the host
 * mounts them (`createModuleRoute`, `platform` and `queryClient` in the
 * router context), in memory, and the test platform it gives them. The
 * platform answers `fetch` with the browser's `fetch` unless `fetch` is
 * given, so MSW's handlers answer it. Render the router inside
 * `PlatformRuntimeProvider` with `test.runtime`, for the event bus, the
 * language and the theme.
 */
export function createModuleStoryRouter({
  routes,
  module,
  path = "",
  ...options
}: ModuleStoryRouterOptions): {
  readonly router: AnyRouter;
  readonly queryClient: QueryClient;
  readonly test: ITestPlatform;
} {
  const test = createTestPlatform({
    fetch: (request) => globalThis.fetch(request),
    ...options,
    module,
  });
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const rootRoute = createRootRouteWithContext<{ queryClient: QueryClient }>()({ component: Outlet });
  const moduleRoute = createModuleRoute({ parentRoute: rootRoute, routes, platform: test.platform });
  const router = createRouter({
    routeTree: rootRoute.addChildren([moduleRoute]),
    history: createMemoryHistory({ initialEntries: [`/${module.slug}${path}`] }),
    context: { queryClient },
  });
  return { router, queryClient, test };
}

/**
 * Renders a module's page as the host would at `/<slug><path>`: its
 * route with loaders, lazy component and search parameters, the router,
 * query client, platform object, event bus, language and theme, and links that navigate between the
 * module's pages. A story of each route keeps every page of an app
 * reachable without the host, its service or a sign-in:
 *
 * ```tsx
 * export const BlockedServers: Story = {
 *   render: () => <ModuleRoutesStory routes={routes} module={{ slug: "mcp-gateway" }} path="/servers?status=blocked" />,
 *   parameters: { mockApi: { handlers: gatewayHandlers() } },
 * };
 * ```
 */
export function ModuleRoutesStory(options: ModuleStoryRouterOptions): JSX.Element {
  const [{ router, queryClient, test }] = useState(() => createModuleStoryRouter(options));
  return (
    <PlatformRuntimeProvider runtime={test.runtime}>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </PlatformRuntimeProvider>
  );
}
