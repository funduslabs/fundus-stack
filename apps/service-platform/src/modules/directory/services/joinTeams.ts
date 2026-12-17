import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { emitEvent } from "../../../shared/outbox/emitEvent.ts";
import { enqueueRelationshipWrite } from "../../../shared/outbox/enqueueRelationshipWrite.ts";
import type { JoinTeamsInput } from "../interfaces/JoinTeamsInput.ts";
import { toTeamMembershipUpdate } from "../mappers/toTeamMembershipUpdate.ts";
import { findTeamIds } from "../repositories/findTeamIds.ts";
import { insertTeamMembers } from "../repositories/insertTeamMembers.ts";

/**
 * Adds a new user to the teams that still exist (`team#member`) and emits
 * `platform.team.member_added` for each.
 */
export async function joinTeams(_context: RequestContext, input: JoinTeamsInput): Promise<void> {
  const { transaction, userId } = input;
  const teamIds = await findTeamIds(transaction, { teamIds: input.teamIds });
  const member = { memberType: "user" as const, memberId: userId };
  for (const teamId of teamIds) {
    const added = await insertTeamMembers(transaction, { teamId, members: [member] });
    if (added.length === 0) continue;
    await enqueueRelationshipWrite(transaction, {
      updates: [toTeamMembershipUpdate({ operation: "touch", teamId, member })],
    });
    await emitEvent(transaction, {
      type: "platform.team.member_added",
      actor: input.actor,
      data: { teamId, memberType: "user", memberId: userId },
    });
  }
}
