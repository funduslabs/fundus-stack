import { computeEtag } from "@fundusstack/server";
import { assertIfMatch } from "../../../services/assertIfMatch.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { enqueueRelationshipDelete } from "../../../repositories/enqueueRelationshipDelete.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { DeleteTeamInput } from "../interfaces/DeleteTeamInput.ts";
import type { TeamRefusal } from "../interfaces/TeamRefusal.ts";
import { toTeamParentUpdates } from "./toTeamParentUpdates.ts";
import { toTeamResource } from "./toTeamResource.ts";
import { deleteTeamRow } from "../repositories/deleteTeamRow.ts";
import { listSubteamIds } from "../repositories/listSubteamIds.ts";
import { loadManageableTeam } from "./loadManageableTeam.ts";
import { teamRefusalError } from "./teamRefusalError.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Deletes a team with its memberships, its roles and permissions
 * (`*.unassigned`) and SpiceDB relationships and emits `platform.team.deleted`. A team with subteams is `409` `team_has_subteams`, one
 * maintained by a connector `409` `managed_externally`.
 */
export async function deleteTeam(context: RequestContext, input: DeleteTeamInput): Promise<void> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  const refusal = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<TeamRefusal | undefined> => {
      const team = await loadManageableTeam(context, { transaction, teamId: input.teamId });
      if (team === undefined) return { kind: "not_found" };
      assertIfMatch({ ifMatch: input.ifMatch, currentEtag: computeEtag(toTeamResource(context, team)) });
      if (team.managedBy !== null) return { kind: "managed_externally", field: "managedBy" };
      if ((await listSubteamIds(transaction, { teamId: team.id })).length > 0) {
        return { kind: "team_has_subteams" };
      }
      await input.access.removeSubjectAssignments(context, {
        transaction,
        subject: { type: "team", id: team.id },
      });
      await deleteTeamRow(transaction, { teamId: team.id });
      await enqueueRelationshipDelete(transaction, { filter: { resourceType: "team", resourceId: team.id } });
      if (team.parentId !== null) {
        await enqueueRelationshipWrite(transaction, {
          updates: toTeamParentUpdates({ teamId: team.id, from: team.parentId, to: null }),
        });
      }
      await reserveQueuedRelationships(transaction);
      await emitEvent(transaction, {
        type: "platform.team.deleted",
        actor: principalActorOf(context),
        data: { teamId: team.id },
      });
      return undefined;
    },
  });
  if (refusal !== undefined) throw teamRefusalError(refusal);
  await applyQueuedRelationships(context, { tenantId });
}
