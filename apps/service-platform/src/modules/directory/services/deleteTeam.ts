import { assertIfMatch } from "../../../http/jsonApi/assertIfMatch.ts";
import { computeEtag } from "../../../http/jsonApi/computeEtag.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import {
  applyQueuedRelationships,
  emitEvent,
  enqueueRelationshipDelete,
} from "../../../shared/outbox/index.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { DeleteTeamInput } from "../interfaces/DeleteTeamInput.ts";
import type { TeamRefusal } from "../interfaces/TeamRefusal.ts";
import { toTeamResource } from "../mappers/toTeamResource.ts";
import { deleteTeamRow } from "../repositories/deleteTeamRow.ts";
import { listSubteamIds } from "../repositories/listSubteamIds.ts";
import { loadManageableTeam } from "./loadManageableTeam.ts";
import { teamRefusalError } from "./teamRefusalError.ts";

/**
 * Deletes a team with its memberships and SpiceDB relationships and emits
 * `team.deleted`. A team with subteams is `409` `team_has_subteams`, one
 * maintained by a connector `409` `managed_externally`.
 */
export async function deleteTeam(context: RequestContext, input: DeleteTeamInput): Promise<void> {
  const tenantId = requestTenantOf(context).id;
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
      await deleteTeamRow(transaction, { teamId: team.id });
      await enqueueRelationshipDelete(transaction, { filter: { resourceType: "team", resourceId: team.id } });
      await emitEvent(transaction, {
        type: "team.deleted",
        actor: principalActorOf(context),
        data: { teamId: team.id },
      });
      return undefined;
    },
  });
  if (refusal !== undefined) throw teamRefusalError(refusal);
  await applyQueuedRelationships(context, { tenantId });
}
