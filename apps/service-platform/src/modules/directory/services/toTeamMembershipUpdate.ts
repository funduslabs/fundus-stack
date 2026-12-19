import type { IRelationshipUpdate } from "@fundusstack/authz";
import type { IToTeamMembershipUpdateArgs } from "../interfaces/IToTeamMembershipUpdateArgs.ts";

/**
 * The SpiceDB change of one team membership: `team#member` of the user or
 * service account, written or deleted.
 */
export function toTeamMembershipUpdate(input: IToTeamMembershipUpdateArgs): IRelationshipUpdate {
  return {
    operation: input.operation,
    relationship: {
      resource: { type: "team", id: input.teamId },
      relation: "member",
      subject: { type: input.member.memberType, id: input.member.memberId },
    },
  };
}
