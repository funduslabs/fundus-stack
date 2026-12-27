import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkIfMatch, computeEtag, type IRequestError } from "@fundusstack/server-sdk/http";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { enqueueRelationshipDelete } from "../../../repositories/enqueueRelationshipDelete.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IDeleteTeamArgs } from "../interfaces/IDeleteTeamArgs.ts";
import type { ITeam } from "../interfaces/ITeam.ts";
import { toTeamParentUpdates } from "./toTeamParentUpdates.ts";
import { toTeamResource } from "./toTeamResource.ts";
import { deleteTeamRow } from "../repositories/deleteTeamRow.ts";
import { listSubteamIds } from "../repositories/listSubteamIds.ts";
import { loadManageableTeam } from "./loadManageableTeam.ts";
import { managedExternallyError } from "./managedExternallyError.ts";

/**
 * Deletes a team with its memberships, its roles and permissions
 * (`*.unassigned`) and SpiceDB relationships and emits `platform.team.deleted`. A team with subteams is `409` `team_has_subteams`, one
 * maintained by a connector `409` `managed_externally`.
 *
 * @param context - The context of the request.
 * @param input - The team, `If-Match` and the writes of access.
 * @returns Nothing, or why the team was not deleted.
 */
export async function deleteTeam(
  context: IRequestContext,
  input: IDeleteTeamArgs,
): Promise<IResult<void, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const tenantId = tenant.value.id;
  const deleted = await runTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const team = await loadManageableTeam(context, { transaction, teamId: input.teamId });
      if (!team.isOk) return team;
      const currentEtag = computeEtag(toTeamResource(context, team.value));
      const fresh = checkIfMatch({ ifMatch: input.ifMatch, currentEtag });
      if (!fresh.isOk) return fresh;
      if (team.value.managedBy !== null) return err(managedExternallyError("team", "managedBy"));
      if ((await listSubteamIds(transaction, { teamId: team.value.id })).length > 0) {
        return err({ code: "team_has_subteams", detail: "Delete or move the subteams first." });
      }
      return removeTeam(context, transaction, { team: team.value, input });
    },
  });
  if (deleted.isOk) await applyQueuedRelationships(context, { tenantId });
  return deleted;
}

/** Removes the team's assignments, row and relationships and emits `platform.team.deleted`. */
async function removeTeam(
  context: IRequestContext,
  transaction: ITenantTransaction,
  removal: { readonly team: ITeam; readonly input: IDeleteTeamArgs },
): Promise<IResult<void, IRequestError>> {
  const { team } = removal;
  const subject = { type: "team" as const, id: team.id };
  const removed = await removal.input.access.removeSubjectAssignments(context, { transaction, subject });
  if (!removed.isOk) return removed;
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
  return ok(undefined);
}
