import { catalogPermissions } from "./catalogPermissions.ts";
import type { IPermissionDefinition } from "../interfaces/IPermissionDefinition.ts";
import { useProductRegistry } from "../clients/useProductRegistry.ts";

/**
 * The permission of the catalogue with this id, or `undefined`.
 */
export function findCatalogPermission(permissionId: string): IPermissionDefinition | undefined {
  return catalogPermissions(useProductRegistry()).find((permission) => permission.id === permissionId);
}
