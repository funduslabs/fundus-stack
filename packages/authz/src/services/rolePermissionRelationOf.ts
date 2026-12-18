import type { SchemaPermission } from "../interfaces/SchemaPermission.ts";
import { spiceDbPermissionNameOf } from "./spiceDbPermissionNameOf.ts";

/** The `role` relation of a permission the role contains: the wildcards it grants to, only `user:*` for a people-only one. */
export function rolePermissionRelationOf(permission: SchemaPermission): string {
  const types = permission.isPeopleOnly === true ? "user:*" : "user:* | service_account:*";
  return `  relation ${spiceDbPermissionNameOf(permission.id)}: ${types}`;
}
