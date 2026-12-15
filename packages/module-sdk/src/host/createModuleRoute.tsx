import { FundusError } from "@fundusstack/core";
import type { AnyRoute } from "@tanstack/react-router";
import { isModuleRoutes } from "../defineRoutes.ts";
import type { Platform } from "../interfaces/Platform.ts";
import { createModulePagesRoute } from "../services/createModulePagesRoute.tsx";

/** @deprecated Removed with FUN-210, together with `createModuleRoute`. */
export interface CreateModuleRouteInput {
  /** The host's layout route the product route goes below. */
  readonly parentRoute: AnyRoute;
  /** The default export of the product's `./routes`. */
  readonly routes: unknown;
  /** The product's platform object, from `createPlatform`. */
  readonly platform: Platform;
}

/**
 * The route `/<slug>` of one product with the routes of its `./routes` as
 * children; see `createModulePagesRoute`. Refuses an export that does not
 * come from the shared `defineRoutes`, and any route, at any depth, that is
 * not below the product route.
 * @deprecated Removed with FUN-210: the host mounts the plugins of
 * `platformRoutes` with `createModulePagesRoute`.
 */
export function createModuleRoute({ parentRoute, routes, platform }: CreateModuleRouteInput): AnyRoute {
  if (!isModuleRoutes(routes)) {
    throw new FundusError(
      "invalid_config",
      `The ./routes of ${platform.module.slug} is not a defineRoutes result of the shared @fundusstack/module-sdk.`,
    );
  }
  const route = createModulePagesRoute({ parentRoute, platform, pages: [routes.createRoutes] });
  if (!route.isOk) throw route.error;
  return route.value;
}
