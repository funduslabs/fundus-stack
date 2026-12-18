import type { ITeamMember } from "@fundusstack/platform-sdk";
import type { ITeamDialogState } from "./ITeamDialogState.ts";
import type { ITeamReference } from "./ITeamReference.ts";

/** Props of `AddTeamMembersDialog`. */
export interface IAddTeamMembersDialogProps extends ITeamDialogState {
  /** The team. */
  readonly team: ITeamReference;
  /** Its members, which cannot be added again. */
  readonly members: readonly ITeamMember[];
}
