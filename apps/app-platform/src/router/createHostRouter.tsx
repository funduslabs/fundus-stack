import { createModuleRoute } from "@fundusstack/module-sdk/host";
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
interface HostRoutes {
  readonly rootRoute: AnyRoute;
  readonly shellRoute: AnyRoute;
}

/** Creates a root route and the layout route below it. */
function createHostRoutes(): HostRoutes {
  const rootRoute = createRootRouteWithContext<HostRouterContext>()({ component: Outlet });
  const shellRoute = createRoute({ getParentRoute: () => rootRoute, id: "shell", component: Shell });
  return { rootRoute, shellRoute };
}

export interface CreateHostRouterInput {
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
 * found. When the tree cannot be built, because a product's routes leave
 * `/<slug>` or break it (duplicate ids), each product is mounted in a
 * router of its own and those that fail are unavailable instead of taking
 * the console down. Returns the router and the products it mounted and
 * could not mount.
 */
export function createHostRouter(input: CreateHostRouterInput) {
  try {
    return buildRouter(input, input.loaded, input.unavailable);
  } catch {
    const loaded: LoadedProduct[] = [];
    const unavailable: UnavailableProduct[] = [...input.unavailable];
    for (const product of input.loaded) {
      try {
        buildRouter(input, [product], []);
        loaded.push(product);
      } catch (error) {
        unavailable.push({ product: product.product, reason: String(error) });
      }
    }
    return buildRouter(input, loaded, unavailable);
  }
}

/** The router with these products mounted; throws when a product's routes break the tree. */
function buildRouter(
  input: CreateHostRouterInput,
  loaded: readonly LoadedProduct[],
  unavailable: readonly UnavailableProduct[],
) {
  const { rootRoute, shellRoute } = createHostRoutes();
  const unavailableRoutes = unavailable.map(({ product }) => {
    const component = () => <UnavailableProductPage product={product} />;
    const route = createRoute({ getParentRoute: () => shellRoute, path: product.slug, component });
    return route.addChildren([createRoute({ getParentRoute: () => route, path: "$", component })]);
  });
  shellRoute.addChildren([
    ...hostPages.map((page) => page.createRoute(shellRoute)),
    ...loaded.map(({ routes, platform }) => createModuleRoute({ parentRoute: shellRoute, routes, platform })),
    ...unavailableRoutes,
    // Last: any other path, inside the layout.
    createRoute({ getParentRoute: () => shellRoute, path: "$", component: NotFoundPage }),
  ]);
  const router = createRouter({
    routeTree: rootRoute.addChildren([shellRoute]),
    context: { queryClient: input.queryClient },
    defaultNotFoundComponent: NotFoundPage,
    notFoundMode: "fuzzy",
    defaultPreload: "intent",
    ...(input.history === undefined ? {} : { history: input.history }),
  });
  return { router, loaded, unavailable };
}
