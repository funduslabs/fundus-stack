import { computeEtag } from "@fundusstack/server";
import { assertIfMatch } from "../../../http/serverReaders.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { emitEvent } from "../../../shared/outbox/emitEvent.ts";
import { enqueueRelationshipWrite } from "../../../shared/outbox/enqueueRelationshipWrite.ts";
import { reserveQueuedRelationships } from "../../../shared/outbox/reserveQueuedRelationships.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import type { ApplyTeamUpdateInput } from "../interfaces/ApplyTeamUpdateInput.ts";
import type { TeamChange } from "../interfaces/TeamChange.ts";
import { toTeamParentUpdates } from "../mappers/toTeamParentUpdates.ts";
import { toTeamResource } from "../mappers/toTeamResource.ts";
import { findTeamByExternalId } from "../repositories/findTeamByExternalId.ts";
import { updateTeamRow } from "../repositories/updateTeamRow.ts";
import { checkTeamParent } from "./checkTeamParent.ts";
import { loadManageableTeam } from "./loadManageableTeam.ts";
import { lockedTeamFieldOf } from "./lockedTeamFieldOf.ts";
import { parentIdOf } from "./parentIdOf.ts";
import { teamChangesOf } from "./teamChangesOf.ts";

/**
 * The steps of a team change inside its transaction: load, lock and check
 * the team (`team#manage`, `If-Match`), refuse what the rules forbid, store
 * the change, emit `platform.team.updated` and queue the move to a new parent,
 * reserved for the caller (`reserveQueuedRelationships`).
 */
export async function applyTeamUpdate(
  context: RequestContext,
  input: ApplyTeamUpdateInput,
): Promise<TeamChange> {
  const { transaction } = input;
  const team = await loadManageableTeam(context, { transaction, teamId: input.teamId });
  if (team === undefined) return { kind: "not_found" };
  assertIfMatch({ ifMatch: input.ifMatch, currentEtag: computeEtag(toTeamResource(context, team)) });
  const { attributes, relationships } = input.document.data;
  const changes = teamChangesOf(team, attributes, parentIdOf(relationships?.parent));
  const locked = lockedTeamFieldOf(team, changes);
  if (locked !== undefined) return { kind: "managed_externally", field: locked };
  if (typeof changes.externalId === "string") {
    const holder = await findTeamByExternalId(transaction, { externalId: changes.externalId });
    if (holder !== undefined) return { kind: "external_id_taken" };
  }
  if (changes.parentId !== undefined) {
    const refusal = await checkTeamParent(context, {
      transaction,
      teamId: team.id,
      parentId: changes.parentId,
    });
    if (refusal !== undefined) return refusal;
  }
  if (Object.keys(changes).length === 0) return { kind: "done", team };
  const updated = await updateTeamRow(transaction, { teamId: team.id, changes });
  const changed = Object.keys(changes).map((name) => (name === "parentId" ? "parent" : name));
  await emitEvent(transaction, {
    type: "platform.team.updated",
    actor: principalActorOf(context),
    data: { teamId: team.id, changed },
  });
  if (changes.parentId !== undefined) {
    await enqueueRelationshipWrite(transaction, {
      updates: toTeamParentUpdates({ teamId: team.id, from: team.parentId, to: changes.parentId }),
    });
    await reserveQueuedRelationships(transaction);
  }
  return { kind: "done", team: updated };
}
