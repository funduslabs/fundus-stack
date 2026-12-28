/** Where a team is to be moved. */
export interface ITeamMoveTarget {
  /** The id of the team it goes below; `undefined` for the top level. */
  readonly parentId: string | undefined;
}
