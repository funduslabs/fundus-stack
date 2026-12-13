import type { AnyRoute } from "@tanstack/react-router";
import type { ModuleParentRoute } from "./ModuleRoutes.ts";

/**
 * The value of a plugin of `platformRoutes`: creates the module's routes as
 * children of the host's `/<slug>` route. Every returned route must be a
 * child of `parentRoute`; the host refuses anything outside `/<slug>`.
 */
export interface ICreateModuleRoutes {
  (parentRoute: ModuleParentRoute): readonly AnyRoute[];
}
