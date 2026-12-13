import type { ICreateModuleRoutes } from "../interfaces/ICreateModuleRoutes.ts";
import { defineExtensionPoint } from "../services/defineExtensionPoint.ts";
import { type } from "../services/type.ts";

/**
 * The pages of a module. The host mounts the routes of every plugin below
 * `/<slug>` of its module; a module cannot define a route outside.
 */
export const platformRoutes = defineExtensionPoint({
  id: "platform.routes",
  version: 1,
  kind: "value",
  isMultiple: true,
  description: "The pages of a module, mounted below /<slug>.",
  value: type<ICreateModuleRoutes>(),
});
