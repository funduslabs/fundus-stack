import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import type { IPlatformPermissionDefinition } from "../../../interfaces/IPlatformPermissionDefinition.ts";
import type { IBuiltInRoleDefinition } from "../interfaces/IBuiltInRoleDefinition.ts";

/**
 * Name, description and initial permissions of the built-in roles of a new
 * organization (ADR 0010): `owner` holds every permission and has no rows,
 * `admin` every platform permission, `member` what
 * every active user may do.
 *
 * @returns The definitions, `owner`, `admin` and `member`.
 */
export function builtInRoleDefinitions(): readonly IBuiltInRoleDefinition[] {
  return [
    { builtIn: "owner", name: "Owner", description: "Holds every permission.", permissionIds: [] },
    {
      builtIn: "admin",
      name: "Admin",
      description: "Administers the organization.",
      permissionIds: permissionIdsOf("admin"),
    },
    {
      builtIn: "member",
      name: "Member",
      description: "Held by every active user.",
      permissionIds: permissionIdsOf("member"),
    },
  ];
}

/**
 * The ids of the platform permissions a built-in role holds in a new
 * organization.
 *
 * @param role - The built-in role, `admin` or `member`.
 * @returns The ids, in catalogue order.
 */
function permissionIdsOf(role: IPlatformPermissionDefinition["roles"][number]): string[] {
  const permissions: readonly IPlatformPermissionDefinition[] = PLATFORM_PERMISSIONS;
  return permissions
    .filter((permission) => permission.roles.includes(role))
    .map((permission) => permission.id);
}
