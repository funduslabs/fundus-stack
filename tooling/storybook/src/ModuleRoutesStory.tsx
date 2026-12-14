import type { ModuleRoutes, TranslationResource } from "@funduslabs/module-sdk";
import { createModuleRoute } from "@funduslabs/module-sdk/host";
import {
  createTestPlatform,
  type CreateTestPlatformOptions,
  type TestPlatform,
} from "@funduslabs/module-sdk/testing";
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

export type ModuleStoryRouterOptions = Omit<CreateTestPlatformOptions, "product"> & {
  /** The default export of the module's `./routes`. */
  readonly routes: ModuleRoutes;
  /** The product the routes belong to; they are mounted below `/<slug>`. */
  readonly product: { readonly slug: string; readonly version?: string };
  /**
   * Where the router starts, below `/<slug>` and with search parameters
   * (`/servers?status=blocked`); the product's start page by default.
   */
  readonly path?: string;
};

/**
 * A router with a module's routes mounted below `/<slug>` as the host
 * mounts them (`createModuleRoute`, `platform` and `queryClient` in the
 * router context), in memory, and the test platform it gives them. The
 * platform answers `fetch` with the browser's `fetch` unless `fetch` is
 * given, so MSW's handlers answer it. Pass `translations` resolved
 * (`{ en, de }`): lazy ones of `defineRoutes` are not loaded.
 */
export function createModuleStoryRouter({
  routes,
  product,
  path = "",
  ...options
}: ModuleStoryRouterOptions): {
  readonly router: AnyRouter;
  readonly queryClient: QueryClient;
  readonly test: TestPlatform;
} {
  const test = createTestPlatform({
    fetch: (request) => globalThis.fetch(request),
    ...options,
    translations: options.translations ?? eagerTranslationsOf(routes),
    product,
  });
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const rootRoute = createRootRouteWithContext<{ queryClient: QueryClient }>()({ component: Outlet });
  const productRoute = createModuleRoute({ parentRoute: rootRoute, routes, platform: test.platform });
  const router = createRouter({
    routeTree: rootRoute.addChildren([productRoute]),
    history: createMemoryHistory({ initialEntries: [`/${product.slug}${path}`] }),
    context: { queryClient },
  });
  return { router, queryClient, test };
}

/** The translations of `defineRoutes` that are not loaded lazily. */
function eagerTranslationsOf(routes: ModuleRoutes): NonNullable<CreateTestPlatformOptions["translations"]> {
  return Object.fromEntries(
    Object.entries(routes.translations).filter(
      (entry): entry is [string, TranslationResource] => typeof entry[1] !== "function",
    ),
  );
}

/**
 * Renders a module's page as the host would at `/<slug><path>`: its
 * route with loaders, lazy component and search parameters, the router,
 * query client and platform object, and links that navigate between the
 * module's pages. A story of each route keeps every page of an app
 * reachable without the host, its service or a sign-in:
 *
 * ```tsx
 * export const BlockedServers: Story = {
 *   render: () => <ModuleRoutesStory routes={routes} product={{ slug: "mcp-gateway" }} path="/servers?status=blocked" />,
 *   parameters: { mockApi: { handlers: gatewayHandlers() } },
 * };
 * ```
 */
export function ModuleRoutesStory(options: ModuleStoryRouterOptions): JSX.Element {
  const [{ router, queryClient }] = useState(() => createModuleStoryRouter(options));
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}
