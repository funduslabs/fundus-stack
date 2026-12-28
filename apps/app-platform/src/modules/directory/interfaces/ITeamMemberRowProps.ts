import type { IRowAction } from "@fundusstack/module-sdk/components";
import type { ITeamMember } from "@fundusstack/platform-sdk";
import type { ITeamMemberLabel } from "./ITeamMemberLabel.ts";
import type { ITeamReference } from "./ITeamReference.ts";

/** Props of `TeamMemberRow`. */
export interface ITeamMemberRowProps extends ITeamMemberLabel {
  /** The member. */
  readonly member: ITeamMember;
  /** The team they are a member of. */
  readonly team: ITeamReference;
  /** The search whose matches in the name and email are marked; empty for none. */
  readonly search: string;
  /** The actions of their menu; none for viewers who may not change the team. */
  readonly actions: readonly IRowAction[];
}
