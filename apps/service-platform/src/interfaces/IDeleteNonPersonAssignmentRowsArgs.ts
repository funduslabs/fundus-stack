/**
 * Several permissions of the catalogue named by id.
 */
export interface IDeleteNonPersonAssignmentRowsArgs {
  /** Permission ids, e.g. `notes.use`, `notes.edit`. */
  readonly permissionIds: readonly string[];
}
