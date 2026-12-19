/**
 * A permission of the catalogue named by id.
 */
export interface IHoldsPermissionArgs {
  /** Permission id, e.g. `notes.use`. */
  readonly permissionId: string;
}
