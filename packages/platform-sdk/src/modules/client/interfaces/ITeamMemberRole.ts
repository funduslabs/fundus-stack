/** A role of a member of a team, and where it comes from. */
export interface ITeamMemberRole {
  /** The id of the role. */
  readonly id: string;
  /** Whether it is given to the member itself. */
  readonly isDirect: boolean;
  /** Ids of the teams that pass it on. */
  readonly teamIds: readonly string[];
}
