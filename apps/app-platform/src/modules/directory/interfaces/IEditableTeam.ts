import type { ITeamReference } from "./ITeamReference.ts";

/** A team as its dialogs change it. */
export interface IEditableTeam extends ITeamReference {
  /** Its description. */
  readonly description: string;
  /** Whether a directory maintains it: its name and description change there. */
  readonly isManaged: boolean;
}
