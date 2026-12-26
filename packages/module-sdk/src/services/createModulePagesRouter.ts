import { FundusError } from "@fundusstack/platform-sdk/core";
import { QueryClient } from "@tanstack/react-query";
import {
  createMemoryHistory,
  createRootRouteWithContext,
  createRouter,
  Outlet,
} from "@tanstack/react-router";
import { platformRoutes } from "../extensionPoints/platformRoutes.ts";
import type { ICreateModulePagesRouterArgs } from "../interfaces/ICreateModulePagesRouterArgs.ts";
import type { IModulePagesRouter } from "../interfaces/IModulePagesRouter.ts";
import { createModulePagesRoute } from "./createModulePagesRoute.tsx";
import { createTestPlatform } from "./createTestPlatform.ts";

/**
 * A router with the pages of a module configuration, as the host mounts
 * them: the module is checked and registered in a test platform, the values
 * of its enabled `platformRoutes` plugins are loaded and mounted below
 * `/<slug>`, with `platform` and `queryClient` in the router context.
 * @param args The module configuration, the path to start at and the test platform or its arguments.
 * @returns The router, its query client and the test platform; rejects for a defective module or invalid pages.
 */
export async function createModulePagesRouter({
  module,
  name,
  path = "",
  platform,
  ...args
}: ICreateModulePagesRouterArgs): Promise<IModulePagesRouter> {
  const test =
    platform ??
    createTestPlatform({
      fetch: (request) => globalThis.fetch(request),
      ...args,
      module: { slug: module.slug, name: name ?? module.slug, version: module.version },
    });
  const registered = await test.register(module, name === undefined ? {} : { name });
  if (!registered.isOk) throw new FundusError("invalid_config", registered.error.reason);
  const plugins = test.registry
    .resolve(platformRoutes)
    .filter((plugin) => plugin.module.slug === module.slug);
  const pages = await Promise.all(plugins.map(async (plugin) => plugin.load?.()));
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const rootRoute = createRootRouteWithContext<{ queryClient: QueryClient }>()({ component: Outlet });
  const modulePlatform = test.platformOf(module.slug) ?? test.platform;
  const moduleRoute = createModulePagesRoute({ parentRoute: rootRoute, platform: modulePlatform, pages });
  if (!moduleRoute.isOk) throw moduleRoute.error;
  const router = createRouter({
    routeTree: rootRoute.addChildren([moduleRoute.value]),
    history: createMemoryHistory({ initialEntries: [`/${module.slug}${path}`] }),
    context: { queryClient },
  });
  return { router, queryClient, test };
}
