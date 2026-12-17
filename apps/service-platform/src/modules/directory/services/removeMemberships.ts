import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { emitEvent } from "../../../shared/outbox/emitEvent.ts";
import { enqueueRelationshipWrite } from "../../../shared/outbox/enqueueRelationshipWrite.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import type { MemberInTransactionInput } from "../interfaces/MemberInTransactionInput.ts";
import { toTeamMembershipUpdate } from "../mappers/toTeamMembershipUpdate.ts";
import { deleteMemberships } from "../repositories/deleteMemberships.ts";

/**
 * Removes a member that goes away (a deleted service account) from every
 * team, with its `team#member` relationships and one `platform.team.member_removed`
 * per team.
 */
export async function removeMemberships(
  context: RequestContext,
  input: MemberInTransactionInput,
): Promise<void> {
  const { transaction } = input;
  const removed = await deleteMemberships(transaction, input);
  if (removed.length === 0) return;
  await enqueueRelationshipWrite(transaction, {
    updates: removed.map((member) =>
      toTeamMembershipUpdate({ operation: "delete", teamId: member.teamId, member }),
    ),
  });
  for (const member of removed) {
    await emitEvent(transaction, {
      type: "platform.team.member_removed",
      actor: principalActorOf(context),
      data: { teamId: member.teamId, memberType: member.memberType, memberId: member.memberId },
    });
  }
}
