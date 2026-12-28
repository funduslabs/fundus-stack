import type { IEditableTeam } from "./IEditableTeam.ts";
import type { ITeamReference } from "./ITeamReference.ts";

/** The current version of a team of a list, read for a dialog that changes it. */
export interface ITeamCurrent {
  /** The team with its description; the name of the list while it is read. */
  readonly team: IEditableTeam;
  /** The team it belongs to; none for a top-level team. */
  readonly parent: ITeamReference | undefined;
  /** Its `ETag`, if the platform sent one. */
  readonly etag: string | undefined;
  /** Whether it was read since the dialog was asked for. */
  readonly isCurrent: boolean;
  /** Why it could not be read, or `null`. */
  readonly error: Error | null;
}
