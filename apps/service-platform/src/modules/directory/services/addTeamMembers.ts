import { notFoundError } from "../../../shared/authorization/index.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import {
  applyQueuedRelationships,
  emitEvent,
  enqueueRelationshipWrite,
} from "../../../shared/outbox/index.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { ChangeTeamMembersInput } from "../interfaces/ChangeTeamMembersInput.ts";
import { toTeamMembershipUpdate } from "../mappers/toTeamMembershipUpdate.ts";
import { insertTeamMembers } from "../repositories/insertTeamMembers.ts";
import { loadManageableTeam } from "./loadManageableTeam.ts";
import { resolveNewTeamMembers } from "./resolveNewTeamMembers.ts";

/**
 * Adds users to a team (`team#member` in SpiceDB) and emits one
 * `team.member_added` per new member; members already in the team stay.
 * A missing or denied team is `404`, a member that is not a user of the
 * organization `422`.
 */
export async function addTeamMembers(context: RequestContext, input: ChangeTeamMembersInput): Promise<void> {
  const tenantId = requestTenantOf(context).id;
  await withTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const team = await loadManageableTeam(context, { transaction, teamId: input.teamId });
      if (team === undefined) throw notFoundError("The team");
      const members = await resolveNewTeamMembers(context, { transaction, document: input.document });
      const added = await insertTeamMembers(transaction, { teamId: team.id, members });
      if (added.length === 0) return;
      await enqueueRelationshipWrite(transaction, {
        updates: added.map((member) =>
          toTeamMembershipUpdate({ operation: "touch", teamId: team.id, member }),
        ),
      });
      for (const member of added) {
        await emitEvent(transaction, {
          type: "team.member_added",
          actor: principalActorOf(context),
          data: { teamId: team.id, memberType: member.memberType, memberId: member.memberId },
        });
      }
    },
  });
  await applyQueuedRelationships(context, { tenantId });
}
