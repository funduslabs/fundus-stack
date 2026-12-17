import type { TeamMember } from "@fundusstack/platform-sdk";
import type { ITeamReference } from "./ITeamReference.ts";

/** Props of `AddTeamMembersForm`. */
export interface IAddTeamMembersFormProps {
  /** The team. */
  readonly team: ITeamReference;
  /** Its members, which cannot be added again. */
  readonly members: readonly TeamMember[];
  /** Closes the dialog, after adding or instead. */
  readonly onDone: () => void;
}
