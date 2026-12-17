import { type AnyRoute, createRoute, type RouteComponent } from "@tanstack/react-router";

/**
 * The child `$` of a module's route: any address below `/<slug>` that none
 * of its pages has.
 *
 * @param parentRoute The module's route.
 * @param component What the address shows.
 * @returns The route.
 */
export const moduleAnyAddressRoute = (parentRoute: AnyRoute, component: RouteComponent): AnyRoute =>
  createRoute({ getParentRoute: () => parentRoute, path: "$", component });
