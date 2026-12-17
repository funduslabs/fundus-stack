import { notFoundError } from "../../../shared/authorization/notFoundError.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { applyQueuedRelationships } from "../../../shared/outbox/applyQueuedRelationships.ts";
import { emitEvent } from "../../../shared/outbox/emitEvent.ts";
import { enqueueRelationshipWrite } from "../../../shared/outbox/enqueueRelationshipWrite.ts";
import { reserveQueuedRelationships } from "../../../shared/outbox/reserveQueuedRelationships.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { AddTeamMembersInput } from "../interfaces/AddTeamMembersInput.ts";
import { toTeamMembershipUpdate } from "../mappers/toTeamMembershipUpdate.ts";
import { insertTeamMembers } from "../repositories/insertTeamMembers.ts";
import { listAncestorTeamIds } from "../repositories/listAncestorTeamIds.ts";
import { loadManageableTeam } from "./loadManageableTeam.ts";
import { resolveNewTeamMembers } from "./resolveNewTeamMembers.ts";

/**
 * Adds users to a team (`team#member` in SpiceDB) and emits one
 * `platform.team.member_added` per new member; members already in the team stay.
 * Needs `platform.manage_teams`
 * (`403`); a missing team is `404`; the caller must hold everything the
 * team confers on its members, its own and its ancestors' assignments with
 * `includeSubteams` (`403` `permission_not_held`); a member that is not a
 * user of the organization is `422`.
 */
export async function addTeamMembers(context: RequestContext, input: AddTeamMembersInput): Promise<void> {
  const tenantId = requestTenantOf(context).id;
  await withTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const team = await loadManageableTeam(context, { transaction, teamId: input.teamId });
      if (team === undefined) throw notFoundError("The team");
      // A new member gets what the team confers: nobody gives more than they hold.
      const ancestorIds = await listAncestorTeamIds(transaction, { teamId: team.id });
      await input.access.assertTeamAccessHeld(context, { transaction, teamId: team.id, ancestorIds });
      const members = await resolveNewTeamMembers(context, { transaction, document: input.document });
      const added = await insertTeamMembers(transaction, { teamId: team.id, members });
      if (added.length === 0) return;
      await enqueueRelationshipWrite(transaction, {
        updates: added.map((member) =>
          toTeamMembershipUpdate({ operation: "touch", teamId: team.id, member }),
        ),
      });
      await reserveQueuedRelationships(transaction);
      for (const member of added) {
        await emitEvent(transaction, {
          type: "platform.team.member_added",
          actor: principalActorOf(context),
          data: { teamId: team.id, memberType: member.memberType, memberId: member.memberId },
        });
      }
    },
  });
  await applyQueuedRelationships(context, { tenantId });
}
