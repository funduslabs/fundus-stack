import type { ITeam } from "@fundusstack/platform-sdk";

/** Props of `TeamItem` and `SubteamList` of `TeamList`. */
export interface ITeamItemProps {
  /** The team. */
  readonly team: ITeam;
  /** Whether the team can show its subteams. */
  readonly isExpandable: boolean;
}
