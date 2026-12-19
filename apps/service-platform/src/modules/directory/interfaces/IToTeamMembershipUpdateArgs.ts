import type { ITeamMemberReference } from "./ITeamMemberReference.ts";

/**
 * One membership of a team that is written or deleted.
 */
export interface IToTeamMembershipUpdateArgs {
  /** `touch` to add the member, `delete` to remove it. */
  readonly operation: "touch" | "delete";
  /** Id of the team. */
  readonly teamId: string;
  /** The member. */
  readonly member: ITeamMemberReference;
}
