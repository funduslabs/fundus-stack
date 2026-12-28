import type { ITeamVersion } from "./ITeamVersion.ts";

/** Props of `DeleteTeamButton`. */
export interface IDeleteTeamButtonProps {
  /** The team as read. */
  readonly version: ITeamVersion;
  /** The team's name. */
  readonly name: string;
  /** Called once the team is deleted, instead of going back to the teams. */
  readonly onDeleted?: (() => void) | undefined;
}
