import type { IPrincipalReference } from "@fundusstack/module-sdk/components";
import type { ITeamMemberMove } from "./ITeamMemberMove.ts";
import type { ITeamMembersSectionProps } from "./ITeamMembersSectionProps.ts";

/** What the menu of a team's members depends on. */
export interface IUseTeamMemberRowActionsArgs extends ITeamMembersSectionProps {
  /** The name of a member, or its id while it is unknown. */
  readonly nameOf: (member: IPrincipalReference) => string;
  /** Called to move a member to another team. */
  readonly onMove: (move: ITeamMemberMove) => void;
}
