import type { IPrincipalReference } from "@fundusstack/module-sdk/components";
import type { ITeamMembersSectionProps } from "./ITeamMembersSectionProps.ts";

/** What the columns of a team's members depend on. */
export interface IUseTeamMemberColumnsArgs extends ITeamMembersSectionProps {
  /** The name of a member, or its id while it is unknown. */
  readonly nameOf: (member: IPrincipalReference) => string;
}
