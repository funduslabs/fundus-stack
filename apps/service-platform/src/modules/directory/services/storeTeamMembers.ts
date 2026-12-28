import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import type { ITeamMembersRows } from "../interfaces/ITeamMembersRows.ts";
import { insertTeamMembers } from "../repositories/insertTeamMembers.ts";
import { toTeamMembershipUpdate } from "./toTeamMembershipUpdate.ts";

/**
 * Inserts the new members of a team, queues their relationships, reserved for the caller, and emits
 * `platform.team.member_added` for each; members already in the team stay.
 *
 * @param context - The request, whose principal is the events' actor.
 * @param transaction - The transaction to write in.
 * @param input - The team and the members.
 */
export async function storeTeamMembers(
  context: IRequestContext,
  transaction: ITenantTransaction,
  input: ITeamMembersRows,
): Promise<void> {
  const { teamId } = input;
  const added = await insertTeamMembers(transaction, input);
  if (added.length === 0) return;
  await enqueueRelationshipWrite(transaction, {
    resource: { type: "team", id: teamId },
    updates: added.map((member) => toTeamMembershipUpdate({ operation: "touch", teamId, member })),
  });
  await reserveQueuedRelationships(transaction);
  for (const member of added) {
    await emitEvent(transaction, {
      type: "platform.team.member_added",
      actor: principalActorOf(context),
      data: { teamId, memberType: member.memberType, memberId: member.memberId },
    });
  }
}
