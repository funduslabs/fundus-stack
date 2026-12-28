import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkIfMatch, computeEtag, type IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import type { IApplyTeamUpdateArgs } from "../interfaces/IApplyTeamUpdateArgs.ts";
import type { ITeam } from "../interfaces/ITeam.ts";
import { toTeamParentUpdates } from "./toTeamParentUpdates.ts";
import { toTeamResource } from "./toTeamResource.ts";
import { updateTeamRow } from "../repositories/updateTeamRow.ts";
import { checkTeamUpdate } from "./checkTeamUpdate.ts";
import { loadManageableTeam } from "./loadManageableTeam.ts";

/**
 * The steps of a team change inside its transaction: load, lock and check
 * the team (`platform.manage_teams`, `404`, `If-Match`), refuse what the
 * rules forbid (`checkTeamUpdate`), store the change, emit
 * `platform.team.updated` and queue the move to a new parent, reserved for
 * the caller (`reserveQueuedRelationships`).
 *
 * @param context - The context of the request.
 * @param input - The transaction, the team, the document, `If-Match` and the writes of access.
 * @returns The team as stored, or why the change is refused.
 */
export async function applyTeamUpdate(
  context: IRequestContext,
  input: IApplyTeamUpdateArgs,
): Promise<IResult<ITeam, IRequestError>> {
  const { transaction } = input;
  const team = await loadManageableTeam(context, { transaction, teamId: input.teamId });
  if (!team.isOk) return team;
  const currentEtag = computeEtag(toTeamResource(context, team.value));
  const fresh = checkIfMatch({ ifMatch: input.ifMatch, currentEtag });
  if (!fresh.isOk) return fresh;
  const changes = await checkTeamUpdate(context, {
    transaction,
    team: team.value,
    document: input.document,
    access: input.access,
  });
  if (!changes.isOk) return changes;
  if (Object.keys(changes.value).length === 0) return team;
  const updated = await updateTeamRow(transaction, { teamId: team.value.id, changes: changes.value });
  if (!updated.isOk) return updated;
  const changed = Object.keys(changes.value).map((name) => (name === "parentId" ? "parent" : name));
  await emitEvent(transaction, {
    type: "platform.team.updated",
    actor: principalActorOf(context),
    data: { teamId: team.value.id, changed },
  });
  const parentId = changes.value.parentId;
  if (parentId !== undefined) {
    await enqueueRelationshipWrite(transaction, {
      resource: { type: "team", id: team.value.id },
      updates: toTeamParentUpdates({ teamId: team.value.id, from: team.value.parentId, to: parentId }),
    });
    await reserveQueuedRelationships(transaction);
  }
  return ok(updated.value);
}
