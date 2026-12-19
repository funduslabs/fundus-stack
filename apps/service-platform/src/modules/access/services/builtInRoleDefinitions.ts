import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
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
      permissionIds: PLATFORM_PERMISSIONS.filter((permission) =>
        (permission.roles as readonly string[]).includes("admin"),
      ).map((permission) => permission.id),
    },
    {
      builtIn: "member",
      name: "Member",
      description: "Held by every active user.",
      permissionIds: PLATFORM_PERMISSIONS.filter((permission) =>
        (permission.roles as readonly string[]).includes("member"),
      ).map((permission) => permission.id),
    },
  ];
}
