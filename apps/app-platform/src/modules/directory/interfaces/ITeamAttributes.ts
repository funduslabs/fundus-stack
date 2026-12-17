/** The attributes of a team the pages show. */
export interface ITeamAttributes {
  /** The team's name. */
  readonly name?: string;
  /** What the team is for. */
  readonly description?: string;
  /** The connector that maintains the team, if any. */
  readonly managedBy?: string | null;
}
