import type { ISchemaPermission } from "../interfaces/ISchemaPermission.ts";
import { spiceDbPermissionNameOf } from "./spiceDbPermissionNameOf.ts";

/**
 * The `role` relation of a permission the role contains: the wildcards it grants to, only `user:*` for a people-only one.
 *
 * @param permission - The catalogue permission; its id names the relation and its people-only flag narrows the wildcards.
 * @returns The schema line that declares the relation on `role`.
 */
export function rolePermissionRelationOf(permission: ISchemaPermission): string {
  const types = permission.isPeopleOnly === true ? "user:*" : "user:* | service_account:*";
  return `  relation ${spiceDbPermissionNameOf(permission.id)}: ${types}`;
}
