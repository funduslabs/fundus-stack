import type { RegistryContext } from "../products/interfaces/RegistryContext.ts";
import { catalogPermissions } from "./catalogPermissions.ts";
import type { PermissionDefinition } from "./interfaces/PermissionDefinition.ts";

/**
 * The permission of the catalogue with this id, or `undefined`.
 */
export function findCatalogPermission(
  context: RegistryContext,
  permissionId: string,
): PermissionDefinition | undefined {
  return catalogPermissions(context).find((permission) => permission.id === permissionId);
}
