import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import type { IJoinTeamsArgs } from "../interfaces/IJoinTeamsArgs.ts";
import { toTeamMembershipUpdate } from "./toTeamMembershipUpdate.ts";
import { findTeamIds } from "../repositories/findTeamIds.ts";
import { insertTeamMembers } from "../repositories/insertTeamMembers.ts";

/**
 * Adds a new user to the teams that still exist (`team#member`) and emits
 * `platform.team.member_added` for each.
 *
 * @param _context - The request; not used.
 * @param input - The transaction to write in, the id of the user, the ids of the teams and the events' actor.
 */
export async function joinTeams(_context: IRequestContext, input: IJoinTeamsArgs): Promise<void> {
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
