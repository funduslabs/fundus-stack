import type { IAssigneeCounts } from "./IAssigneeCounts.ts";
import type { IRoleRow } from "./IRoleRow.ts";

/**
 * A role with the ids of the permissions it contains; the built-in `owner`
 * contains every permission of the catalogue.
 */
export interface IRole extends IRoleRow {
  /** Permission ids, sorted. */
  readonly permissionIds: readonly string[];
  /** Who holds the role directly; only in the list of roles, and never for the built-in `member`. */
  readonly assigneeCounts?: IAssigneeCounts;
}
