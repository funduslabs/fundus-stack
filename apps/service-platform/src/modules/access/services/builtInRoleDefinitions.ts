import { platformPermissions } from "../../../shared/authorization/index.ts";
import type { BuiltInRoleDefinition } from "../interfaces/BuiltInRoleDefinition.ts";

/**
 * Name, description and initial permissions of the built-in roles of a new
 * organization (ADR 0010): `owner` holds every permission and has no rows,
 * `admin` every platform permission but `manage_licenses`, `member` what
 * every active user may do.
 */
export const builtInRoleDefinitions: readonly BuiltInRoleDefinition[] = [
  { builtIn: "owner", name: "Owner", description: "Holds every permission.", permissionIds: [] },
  {
    builtIn: "admin",
    name: "Admin",
    description: "Administers the organization.",
    permissionIds: platformPermissions
      .filter((permission) => (permission.roles as readonly string[]).includes("admin"))
      .map((permission) => permission.id),
  },
  {
    builtIn: "member",
    name: "Member",
    description: "Held by every active user.",
    permissionIds: platformPermissions
      .filter((permission) => (permission.roles as readonly string[]).includes("member"))
      .map((permission) => permission.id),
  },
];
