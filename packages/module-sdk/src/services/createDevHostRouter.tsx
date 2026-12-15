import type { QueryClient } from "@tanstack/react-query";
import {
  type AnyRouter,
  createRootRouteWithContext,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import type { ReactNode } from "react";
import { DevHostLayout } from "../components/DevHostLayout.tsx";
import type { ICreateDevHostRouterArgs } from "../interfaces/ICreateDevHostRouterArgs.ts";
import { createModulePagesRoute } from "./createModulePagesRoute.tsx";

/**
 * The router of the development host, in the browser's address bar: the
 * layout, a home page at `/` and the module's pages below `/<slug>`, mounted
 * as `app-platform` mounts them.
 * @param args The loaded module, its pages, the query client and why the pages could not be loaded.
 * @returns The router.
 */
export function createDevHostRouter({
  loaded,
  pages,
  queryClient,
  pagesError,
}: ICreateDevHostRouterArgs): AnyRouter {
  const { test, slug } = loaded;
  const modulePlatform = test.platformOf(slug) ?? test.platform;
  const rootRoute = createRootRouteWithContext<{ queryClient: QueryClient }>()({
    component: function DevHostRoot(): ReactNode {
      return <DevHostLayout loaded={loaded} {...(pagesError === undefined ? {} : { pagesError })} />;
    },
  });
  const moduleRoute = createModulePagesRoute({ parentRoute: rootRoute, platform: modulePlatform, pages });
  const homeRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/",
    component: function DevHostHome(): ReactNode {
      return <p>{`The pages of ${slug} are below /${slug}; its navigation is above.`}</p>;
    },
  });
  if (!moduleRoute.isOk) {
    return createDevHostRouter({ loaded, pages: [], queryClient, pagesError: moduleRoute.error.message });
  }
  return createRouter({
    routeTree: rootRoute.addChildren([homeRoute, moduleRoute.value]),
    context: { queryClient },
  });
}
