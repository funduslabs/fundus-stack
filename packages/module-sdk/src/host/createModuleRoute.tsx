import { FundusError } from "@funduslabs/core";
import { type AnyRoute, createRoute, Outlet } from "@tanstack/react-router";
import { isModuleRoutes } from "../defineRoutes.ts";
import type { Platform } from "../interfaces/Platform.ts";
import type { ModuleParentRoute } from "../interfaces/ModuleRoutes.ts";
import { PlatformProvider } from "../PlatformContext.tsx";

export interface CreateModuleRouteInput {
  /** The host's layout route the product route goes below. */
  readonly parentRoute: AnyRoute;
  /** The default export of the product's `./routes`. */
  readonly routes: unknown;
  /** The product's platform object, from `createPlatform`. */
  readonly platform: Platform;
}

/**
 * The route `/<slug>` of one product with the module's routes as children
 * (ADR G-0016 §4): it puts the product's platform object into the router
 * context (`context.platform` in loaders) and renders the children inside a
 * `PlatformProvider` (`usePlatform()` in components). Refuses an export
 * that does not come from the shared `defineRoutes`, and routes that are not
 * direct children of the product route.
 */
export function createModuleRoute({ parentRoute, routes, platform }: CreateModuleRouteInput): AnyRoute {
  const { slug } = platform.product;
  if (!isModuleRoutes(routes)) {
    throw new FundusError(
      "invalid_config",
      `The ./routes of ${slug} is not a defineRoutes result of the shared @funduslabs/module-sdk.`,
    );
  }
  const productRoute = createRoute({
    getParentRoute: () => parentRoute,
    path: slug,
    beforeLoad: () => ({ platform }),
    component: function ProductOutlet() {
      return (
        <PlatformProvider platform={platform}>
          <Outlet />
        </PlatformProvider>
      );
    },
  });
  const children = routes.createRoutes(productRoute as unknown as ModuleParentRoute);
  if (!Array.isArray(children)) {
    throw new FundusError("invalid_config", `The routes of ${slug} are not a list.`);
  }
  for (const child of children as readonly AnyRoute[]) {
    if (child?.isRoot !== false || child.options?.getParentRoute?.() !== productRoute) {
      throw new FundusError(
        "invalid_config",
        `Every route of ${slug} must be a child of the route the host passes to defineRoutes.`,
      );
    }
  }
  return productRoute.addChildren(children);
}
