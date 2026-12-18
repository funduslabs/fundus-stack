import type { ISchemaPermission } from "../interfaces/ISchemaPermission.ts";
import { spiceDbPermissionNameOf } from "./spiceDbPermissionNameOf.ts";

/** The `role` relation of a permission the role contains: the wildcards it grants to, only `user:*` for a people-only one. */
export function rolePermissionRelationOf(permission: ISchemaPermission): string {
  const types = permission.isPeopleOnly === true ? "user:*" : "user:* | service_account:*";
  return `  relation ${spiceDbPermissionNameOf(permission.id)}: ${types}`;
}
