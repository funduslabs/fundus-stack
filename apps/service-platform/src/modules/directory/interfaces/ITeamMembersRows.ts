import type { ITeamMemberReference } from "./ITeamMemberReference.ts";

/**
 * Members to add to or remove from one team.
 */
export interface ITeamMembersRows {
  /** Id of the team. */
  readonly teamId: string;
  /** The members. */
  readonly members: readonly ITeamMemberReference[];
}
