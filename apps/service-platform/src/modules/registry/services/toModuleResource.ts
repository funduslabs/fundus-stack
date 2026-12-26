import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import type { ITenantModule } from "../interfaces/ITenantModule.ts";

/**
 * Turns a module of the module list into its `modules` resource: the slug as
 * id, what the administration shows and the position in the list. The
 * address of the module's server is not part of it; the browser loads the
 * module only through the module proxy.
 *
 * @param module - The module of the tenant's module list.
 * @param position - Its place in the list, from the start.
 * @returns The `modules` resource.
 */
export function toModuleResource(module: ITenantModule, position: number): IJsonApiResource {
  return {
    type: "modules",
    id: module.slug,
    attributes: {
      name: module.name,
      description: module.description,
      source: module.source,
      position,
    },
  };
}
