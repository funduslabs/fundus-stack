/** Where the roles of a team come from. */
export interface ITeamRoleSources {
  /** The ids of the roles given to the team itself. */
  readonly own: ReadonlySet<string>;
  /** The names of the teams above that pass a role on, by the id of the role. */
  readonly inherited: ReadonlyMap<string, readonly string[]>;
}
