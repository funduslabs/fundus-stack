import type { RegistryContext } from "../products/interfaces/RegistryContext.ts";
import { catalogPermissions } from "./catalogPermissions.ts";

/**
 * The ids of the permissions of the catalogue that only people may hold
 * (`isPeopleOnly` in a product's manifest).
 */
export function peopleOnlyPermissionIds(context: RegistryContext): string[] {
  return catalogPermissions(context)
    .filter((permission) => permission.isPeopleOnly === true)
    .map((permission) => permission.id);
}
