import type { IRoleRow } from "./IRoleRow.ts";

/**
 * A role with the ids of the permissions it contains; the built-in `owner`
 * contains every permission of the catalogue.
 */
export interface IRole extends IRoleRow {
  /** Permission ids, sorted. */
  readonly permissionIds: readonly string[];
}
