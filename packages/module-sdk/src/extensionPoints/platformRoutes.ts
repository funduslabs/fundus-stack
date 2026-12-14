import type { ICreateModuleRoutes } from "../interfaces/ICreateModuleRoutes.ts";
import type { IType } from "../interfaces/IType.ts";
import { defineExtensionPoint } from "../services/defineExtensionPoint.ts";
import { type } from "../services/type.ts";

/**
 * The pages of a module. The host mounts the routes of every plugin below
 * `/<slug>` of its module; a module cannot define a route outside.
 */
export const platformRoutes: {
  readonly id: "platform.routes";
  readonly version: 1;
  readonly kind: "value";
  readonly isMultiple: true;
  readonly description: "The pages of a module, mounted below /<slug>.";
  readonly value: IType<ICreateModuleRoutes>;
} = defineExtensionPoint({
  id: "platform.routes",
  version: 1,
  kind: "value",
  isMultiple: true,
  description: "The pages of a module, mounted below /<slug>.",
  value: type<ICreateModuleRoutes>(),
});
