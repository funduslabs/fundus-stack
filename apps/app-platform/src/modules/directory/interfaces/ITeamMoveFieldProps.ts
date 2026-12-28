import type { ITeamDraft } from "./ITeamDraft.ts";
import type { ITeamReference } from "./ITeamReference.ts";

/** Props of `TeamMoveField`. */
export interface ITeamMoveFieldProps {
  /** The team as typed so far. */
  readonly draft: Pick<ITeamDraft, "parentId" | "handleParentChange">;
  /** The id of an existing team; none for a new one. */
  readonly teamId: string | undefined;
  /** The team it belongs to now, or is created from; none for a top-level team. */
  readonly parent: ITeamReference | undefined;
}
