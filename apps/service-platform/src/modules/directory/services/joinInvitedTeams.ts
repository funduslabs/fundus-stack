import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { emitEvent, enqueueRelationshipWrite } from "../../../shared/outbox/index.ts";
import type { JoinInvitedTeamsInput } from "../interfaces/JoinInvitedTeamsInput.ts";
import { toTeamMembershipUpdate } from "../mappers/toTeamMembershipUpdate.ts";
import { findTeamIds } from "../repositories/findTeamIds.ts";
import { insertTeamMembers } from "../repositories/insertTeamMembers.ts";

/**
 * Adds a user who accepted an invitation to the invitation's teams that
 * still exist (`team#member`) and emits `team.member_added` for each.
 */
export async function joinInvitedTeams(
  _context: RequestContext,
  input: JoinInvitedTeamsInput,
): Promise<void> {
  const { transaction, user } = input;
  const teamIds = await findTeamIds(transaction, { teamIds: input.invitation.teams });
  const member = { memberType: "user" as const, memberId: user.id };
  for (const teamId of teamIds) {
    const added = await insertTeamMembers(transaction, { teamId, members: [member] });
    if (added.length === 0) continue;
    await enqueueRelationshipWrite(transaction, {
      updates: [toTeamMembershipUpdate({ operation: "touch", teamId, member })],
    });
    await emitEvent(transaction, {
      type: "team.member_added",
      actor: { type: "user", id: user.id },
      data: { teamId, memberType: "user", memberId: user.id },
    });
  }
}
