import type { TeamMemberReference } from "./TeamMemberReference.ts";

/**
 * Members to add to or remove from one team.
 */
export interface TeamMembersRowsInput {
  /** Id of the team. */
  readonly teamId: string;
  /** The members. */
  readonly members: readonly TeamMemberReference[];
}
