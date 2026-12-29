/** Roles given to a team. */
export interface ITeamRolesInput {
  /** The team's id. */
  readonly teamId: string;
  /** The ids of the roles. */
  readonly roleIds: readonly string[];
}
