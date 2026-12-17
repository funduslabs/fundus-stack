import type { IPrincipalReference } from "../../../interfaces/IPrincipalReference.ts";

/** Users and service accounts added to or removed from a team. */
export interface ITeamMembersChange {
  /** The team's id. */
  readonly teamId: string;
  /** The members. */
  readonly members: readonly IPrincipalReference[];
}
