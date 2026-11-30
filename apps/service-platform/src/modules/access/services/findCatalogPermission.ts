import {
  platformPermissions,
  type PlatformPermissionDefinition,
} from "../../../shared/authorization/index.ts";

/**
 * The permission of the catalogue with this id; product permissions join
 * the catalogue with the registry.
 */
export function findCatalogPermission(permissionId: string): PlatformPermissionDefinition | undefined {
  return platformPermissions.find((permission) => permission.id === permissionId);
}
