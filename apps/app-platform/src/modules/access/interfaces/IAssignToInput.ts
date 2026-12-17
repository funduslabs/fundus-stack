import type { IPrincipalReference } from "../../../interfaces/IPrincipalReference.ts";

/** The principals a role or permission is given to. */
export interface IAssignToInput {
  /** The users, teams and service accounts chosen. */
  readonly principals: readonly IPrincipalReference[];
  /** Whether a team's assignment also reaches the members of every subteam. */
  readonly isIncludingSubteams: boolean;
}
