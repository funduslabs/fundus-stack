import type { RoleRow } from "./RoleRow.ts";

/**
 * A role with the ids of the permissions it contains; the built-in `owner`
 * contains every permission of the catalogue.
 */
export interface Role extends RoleRow {
  /** Permission ids, sorted. */
  readonly permissionIds: readonly string[];
}
