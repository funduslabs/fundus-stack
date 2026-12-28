import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import type { ITeamMember } from "../interfaces/ITeamMember.ts";
import type { ITeamMembersRows } from "../interfaces/ITeamMembersRows.ts";
import { deleteTeamMembers } from "../repositories/deleteTeamMembers.ts";
import { toTeamMembershipUpdate } from "./toTeamMembershipUpdate.ts";

/**
 * Deletes members of a team, queues the removal of their relationships, reserved for the caller, and emits
 * `platform.team.member_removed` for each; others are ignored.
 *
 * @param context - The request, whose principal is the events' actor.
 * @param transaction - The transaction to write in.
 * @param input - The team and the members.
 * @returns The members that were in the team.
 */
export async function dropTeamMembers(
  context: IRequestContext,
  transaction: ITenantTransaction,
  input: ITeamMembersRows,
): Promise<ITeamMember[]> {
  const { teamId } = input;
  const removed = await deleteTeamMembers(transaction, input);
  if (removed.length === 0) return removed;
  await enqueueRelationshipWrite(transaction, {
    resource: { type: "team", id: teamId },
    updates: removed.map((member) => toTeamMembershipUpdate({ operation: "delete", teamId, member })),
  });
  await reserveQueuedRelationships(transaction);
  for (const member of removed) {
    await emitEvent(transaction, {
      type: "platform.team.member_removed",
      actor: principalActorOf(context),
      data: { teamId, memberType: member.memberType, memberId: member.memberId },
    });
  }
  return removed;
}
