import type { IEditableTeam } from "./IEditableTeam.ts";
import type { ITeamReference } from "./ITeamReference.ts";

/** A team to edit, as it was read. */
export interface ITeamEdit {
  /** Changes a team. */
  readonly mode: "edit";
  /** The team with its description. */
  readonly team: IEditableTeam;
  /** The team it belongs to; none for a top-level team. */
  readonly parent: ITeamReference | undefined;
  /** Its `ETag`, if the platform sent one. */
  readonly etag: string | undefined;
}
