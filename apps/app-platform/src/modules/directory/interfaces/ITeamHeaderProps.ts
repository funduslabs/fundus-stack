import type { ITeamProps } from "./ITeamProps.ts";

/** Props of `TeamHeader`. */
export interface ITeamHeaderProps extends ITeamProps {
  /** Holds `platform.manage_teams`: edits and deletes the team. */
  readonly canManage: boolean;
  /** Opens the dialog that edits the team. */
  readonly onEdit: () => void;
}
