import { catalogPermissions } from "./catalogPermissions.ts";
import type { PermissionDefinition } from "../interfaces/PermissionDefinition.ts";
import { useProductRegistry } from "../clients/useProductRegistry.ts";

/**
 * The permission of the catalogue with this id, or `undefined`.
 */
export function findCatalogPermission(permissionId: string): PermissionDefinition | undefined {
  return catalogPermissions(useProductRegistry()).find((permission) => permission.id === permissionId);
}
