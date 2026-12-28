import type { ITeamReference } from "./ITeamReference.ts";

/** Props of `TeamParentField`. */
export interface ITeamParentFieldProps {
  /** The id of the chosen team, or `undefined` for a top-level team. */
  readonly parentId: string | undefined;
  /** The parent the form opened with, if any. */
  readonly initial: ITeamReference | undefined;
  /** The id of the team that is moved; none for a new team. */
  readonly movedId?: string;
  /** Takes the id of the chosen team, or `undefined` for a top-level team. */
  readonly onParentChange: (parentId: string | undefined) => void;
}
