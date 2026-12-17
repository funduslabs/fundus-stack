import type { ITeamProps } from "./ITeamProps.ts";

/** Props of `TeamHeader` and `TeamActions`. */
export interface ITeamHeaderProps extends ITeamProps {
  /** Holds `platform.manage_teams`: renames and deletes the team. */
  readonly canManage: boolean;
  /** Opens the dialog that renames the team. */
  readonly onEdit: () => void;
}
