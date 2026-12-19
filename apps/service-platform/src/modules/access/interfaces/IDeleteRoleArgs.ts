/**
 * A role to delete.
 */
export interface IDeleteRoleArgs {
  /** Id of the role of the path. */
  readonly roleId: string;
  /** `If-Match` of the request. */
  readonly ifMatch: string;
}
