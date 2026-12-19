import { catalogPermissions } from "./catalogPermissions.ts";
import type { IPermissionDefinition } from "../interfaces/IPermissionDefinition.ts";
import { useProductRegistry } from "../clients/useProductRegistry.ts";

/**
 * The permission of the catalogue with this id, or `undefined`.
 *
 * @param permissionId - The id, `<slug>.<name>`.
 * @returns The definition of the permission, or `undefined` when the catalogue has none with the id.
 */
export function findCatalogPermission(permissionId: string): IPermissionDefinition | undefined {
  return catalogPermissions(useProductRegistry()).find((permission) => permission.id === permissionId);
}
