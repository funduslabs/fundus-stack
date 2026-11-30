import { platformPermissions } from "../../../shared/authorization/index.ts";
import type { Role } from "../interfaces/Role.ts";
import type { RoleRow } from "../interfaces/RoleRow.ts";

/**
 * A stored role with its permissions; the built-in `owner` holds every
 * permission of the catalogue.
 */
export function toRole(row: RoleRow, permissionIds: readonly string[]): Role {
  return {
    ...row,
    permissionIds:
      row.builtIn === "owner" ? platformPermissions.map((permission) => permission.id) : [...permissionIds],
  };
}
