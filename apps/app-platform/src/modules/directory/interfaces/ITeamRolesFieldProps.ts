import type { ITeamChoiceFieldProps } from "./ITeamChoiceFieldProps.ts";

/** Props of `TeamRolesField`. */
export interface ITeamRolesFieldProps extends ITeamChoiceFieldProps {
  /** The id of the chosen parent team, whose roles the team inherits; `undefined` for a top-level team. */
  readonly parentId: string | undefined;
}
