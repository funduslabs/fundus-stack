/**
 * A team to delete.
 */
export interface DeleteTeamInput {
  /** Id of the team of the path. */
  readonly teamId: string;
  /** `If-Match` as sent. */
  readonly ifMatch: string;
}
