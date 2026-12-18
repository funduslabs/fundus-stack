import { toHttpError } from "@fundusstack/server";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { ChangeTeamMembersInput } from "../interfaces/ChangeTeamMembersInput.ts";
import { toTeamMemberReference } from "./toTeamMemberReference.ts";
import { toTeamMembershipUpdate } from "./toTeamMembershipUpdate.ts";
import { deleteTeamMembers } from "../repositories/deleteTeamMembers.ts";
import { loadManageableTeam } from "./loadManageableTeam.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Removes members from a team (`team#member` in SpiceDB) and emits one
 * `platform.team.member_removed` per removed member; others are ignored. Needs
 * `platform.manage_teams` (`403`); a missing team is `404`.
 */
export async function removeTeamMembers(
  context: RequestContext,
  input: ChangeTeamMembersInput,
): Promise<void> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  await withTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const team = await loadManageableTeam(context, { transaction, teamId: input.teamId });
      if (team === undefined) throw toHttpError(notFoundError("The team"));
      const members = (input.document.data ?? [])
        .map((identifier) => toTeamMemberReference(identifier))
        .filter((reference) => reference !== undefined);
      const removed = await deleteTeamMembers(transaction, { teamId: team.id, members });
      if (removed.length === 0) return;
      await enqueueRelationshipWrite(transaction, {
        updates: removed.map((member) =>
          toTeamMembershipUpdate({ operation: "delete", teamId: team.id, member }),
        ),
      });
      await reserveQueuedRelationships(transaction);
      for (const member of removed) {
        await emitEvent(transaction, {
          type: "platform.team.member_removed",
          actor: principalActorOf(context),
          data: { teamId: team.id, memberType: member.memberType, memberId: member.memberId },
        });
      }
    },
  });
  await applyQueuedRelationships(context, { tenantId });
}
