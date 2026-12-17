import type { ITeamReference } from "./ITeamReference.ts";

/** Props of `TeamSubteamsSection`. */
export interface ITeamSubteamsSectionProps {
  /** The team. */
  readonly team: ITeamReference;
  /** Holds `platform.manage_teams`: creates subteams. */
  readonly canManage: boolean;
  /** Opens the dialog that creates a subteam. */
  readonly onCreateSubteam: () => void;
}
