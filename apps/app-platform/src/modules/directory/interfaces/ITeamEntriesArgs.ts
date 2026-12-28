/** The team whose members, subteams or roles a panel lists. */
export interface ITeamEntriesArgs {
  /** The id of the team. */
  readonly teamId: string;
  /** How many the tag says there are. */
  readonly count: number;
}
