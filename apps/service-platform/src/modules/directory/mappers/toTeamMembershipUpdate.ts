import type { RelationshipUpdate } from "../../../shared/clients/spicedb/index.ts";
import type { TeamMembershipChangeInput } from "../interfaces/TeamMembershipChangeInput.ts";

/**
 * The SpiceDB change of one team membership: `team#member` of the user or
 * service account, written or deleted.
 */
export function toTeamMembershipUpdate(input: TeamMembershipChangeInput): RelationshipUpdate {
  return {
    operation: input.operation,
    relationship: {
      resource: { type: "team", id: input.teamId },
      relation: "member",
      subject: { type: input.member.memberType, id: input.member.memberId },
    },
  };
}
