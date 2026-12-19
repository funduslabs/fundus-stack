import type { IProductRegistry } from "../interfaces/IProductRegistry.ts";
import { catalogPermissions } from "./catalogPermissions.ts";

/**
 * The ids of the permissions of the catalogue that only people may hold
 * (`isPeopleOnly` in a product's manifest).
 *
 * @param registry - The products: `useProductRegistry()`, or those a new schema is composed of.
 * @returns The ids of the permissions.
 */
export function peopleOnlyPermissionIds(registry: IProductRegistry): string[] {
  return catalogPermissions(registry)
    .filter((permission) => permission.isPeopleOnly === true)
    .map((permission) => permission.id);
}
