import type { ITeamHeaderProps } from "./ITeamHeaderProps.ts";

/** Props of `TeamActions`. */
export interface ITeamActionsProps extends ITeamHeaderProps {
  /** Called once the team is deleted, instead of going back to the teams. */
  readonly onDeleted?: (() => void) | undefined;
}
