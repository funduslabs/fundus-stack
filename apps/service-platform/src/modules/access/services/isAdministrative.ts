import type { IPlatformPermissionDefinition } from "../../../interfaces/IPlatformPermissionDefinition.ts";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";

/**
 * Whether a permission administers the platform: every one of the platform
 * itself that not every member has in a new organization, above all those over
 * people and access. A permission of a product is none.
 *
 * @param permissionId - The id of the permission, e.g. `platform.manage_users`.
 * @returns Whether it administers the platform.
 */
export function isAdministrative(permissionId: string): boolean {
  const permissions: readonly IPlatformPermissionDefinition[] = PLATFORM_PERMISSIONS;
  const permission = permissions.find(({ id }) => id === permissionId);
  return permission !== undefined && !permission.roles.includes("member");
}
