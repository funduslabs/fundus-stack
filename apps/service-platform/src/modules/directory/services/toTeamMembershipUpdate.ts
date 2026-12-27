import type { IRelationshipUpdate } from "@fundusstack/server-sdk/spicedb";
import type { IToTeamMembershipUpdateArgs } from "../interfaces/IToTeamMembershipUpdateArgs.ts";

/**
 * The SpiceDB change of one team membership: `team#member` of the user or
 * service account, written or deleted.
 *
 * @param input - Whether to write or delete, the id of the team and the member.
 * @returns The relationship update.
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
