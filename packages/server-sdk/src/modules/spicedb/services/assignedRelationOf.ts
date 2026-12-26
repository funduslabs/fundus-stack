import { ASSIGNEE_TYPES } from "../constants/ASSIGNEE_TYPES.ts";
import type { ISchemaPermission } from "../interfaces/ISchemaPermission.ts";
import { spiceDbPermissionNameOf } from "./spiceDbPermissionNameOf.ts";

/**
 * The `tenant` relation of the subjects a permission is given to directly: only users for a people-only one.
 *
 * @param permission - The catalogue permission; its id names the relation and its people-only flag narrows the subject types.
 * @returns The schema line that declares the `assigned_<name>` relation.
 */
export function assignedRelationOf(permission: ISchemaPermission): string {
  const types = permission.isPeopleOnly === true ? "user" : ASSIGNEE_TYPES;
  return `  relation assigned_${spiceDbPermissionNameOf(permission.id)}: ${types}`;
}
