import type { ITeam } from "@fundusstack/platform-sdk";

/** Props of `TeamItem` and `SubteamList` of `TeamList`. */
export interface ITeamItemProps {
  /** The team. */
  readonly team: ITeam;
  /** The search whose matches in the names are marked; empty for none. */
  readonly search: string;
  /** Whether the team can show its subteams. */
  readonly isExpandable: boolean;
  /** Whether it also shows its direct members while open. */
  readonly shouldShowMembers: boolean;
  /** Whether it is open until the viewer closes it. */
  readonly isOpenByDefault: boolean;
}
