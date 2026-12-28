import type { ITeam } from "@fundusstack/platform-sdk";

/** Props of `TeamRow`. */
export interface ITeamRowProps {
  /** The team. */
  readonly team: ITeam;
  /** The search whose matches in the name are marked; empty for none. */
  readonly search: string;
  /** Whether something that can go to the team is held over it or its members. */
  readonly isDropTarget: boolean;
}
