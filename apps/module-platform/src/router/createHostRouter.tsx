import type { QueryClient } from "@tanstack/react-query";
import {
  type AnyRoute,
  createRootRouteWithContext,
  createRoute,
  createRouter,
  type RouterHistory,
  Outlet,
} from "@tanstack/react-router";
import type { LoadedProduct, UnavailableProduct } from "../bootstrap/interfaces.ts";
import { Shell } from "../layout/Shell.tsx";
import { NotFoundPage } from "../pages/NotFoundPage.tsx";
import { UnavailableProductPage } from "../pages/UnavailableProductPage.tsx";
import { hostPages } from "./hostPages.tsx";

/** The context of the host's routes; product routes add `platform` (ADR G-0016 §4.4). */
interface HostRouterContext {
  readonly queryClient: QueryClient;
}

/** The root route and the layout route every page and product goes below. */
export interface HostRoutes {
  readonly rootRoute: AnyRoute;
  readonly shellRoute: AnyRoute;
}

/** Creates the root and layout routes before products are loaded below the layout. */
export function createHostRoutes(): HostRoutes {
  const rootRoute = createRootRouteWithContext<HostRouterContext>()({ component: Outlet });
  const shellRoute = createRoute({ getParentRoute: () => rootRoute, id: "shell", component: Shell });
  return { rootRoute, shellRoute };
}

export interface CreateHostRouterInput extends HostRoutes {
  readonly loaded: readonly LoadedProduct[];
  readonly unavailable: readonly UnavailableProduct[];
  readonly queryClient: QueryClient;
  /** Browser history by default; tests pass a memory history. */
  readonly history?: RouterHistory;
}

/**
 * The route tree, built once after the products are loaded (ADR G-0011
 * §4.4): the host's own pages and each loaded product's `/<slug>` route
 * below the layout, and for each unavailable product a page that says
 * so. Any other path, a product the user may not use among them, is not
 * found.
 */
export function createHostRouter(input: CreateHostRouterInput) {
  const { rootRoute, shellRoute } = input;
  const unavailableRoutes = input.unavailable.map(({ product }) => {
    const component = () => <UnavailableProductPage product={product} />;
    const route = createRoute({ getParentRoute: () => shellRoute, path: product.slug, component });
    return route.addChildren([createRoute({ getParentRoute: () => route, path: "$", component })]);
  });
  shellRoute.addChildren([
    ...hostPages.map((page) => page.createRoute(shellRoute)),
    ...input.loaded.map((product) => product.route),
    ...unavailableRoutes,
    // Last: any other path, inside the layout.
    createRoute({ getParentRoute: () => shellRoute, path: "$", component: NotFoundPage }),
  ]);
  return createRouter({
    routeTree: rootRoute.addChildren([shellRoute]),
    context: { queryClient: input.queryClient },
    defaultNotFoundComponent: NotFoundPage,
    notFoundMode: "fuzzy",
    defaultPreload: "intent",
    ...(input.history === undefined ? {} : { history: input.history }),
  });
}
