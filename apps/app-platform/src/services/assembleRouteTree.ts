import type { AnyRoute } from "@tanstack/react-router";
import { HOST_ROUTES } from "../constants/HOST_ROUTES.ts";
import { notFoundRoute } from "../routes/notFoundRoute.tsx";
import { rootRoute } from "../routes/rootRoute.tsx";
import { shellRoute } from "../routes/shellRoute.tsx";

/**
 * The host's route tree with these module routes: below the layout the
 * host's pages, the modules' `/<slug>` routes and, last, the page not found.
 * The root, the layout and the host's pages are module-level routes that
 * every router of the page shares, so this sets the children of the shared
 * layout: a router must read the tree (`createRouter`, or `buildRouteTree`
 * and `setRoutes`) right after this call, before the tree is assembled
 * again. A router keeps what it read, so a later tree changes no other router.
 *
 * @param moduleRoutes The `/<slug>` routes of the modules.
 * @returns The root of the tree.
 */
export function assembleRouteTree(moduleRoutes: readonly AnyRoute[]): typeof rootRoute {
  shellRoute.addChildren([...HOST_ROUTES, ...moduleRoutes, notFoundRoute]);
  rootRoute.addChildren([shellRoute]);
  return rootRoute;
}
