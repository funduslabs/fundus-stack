import { createUuidV7 } from "@fundusstack/core";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { CreateTeamInput } from "../interfaces/CreateTeamInput.ts";
import type { Team } from "../interfaces/Team.ts";
import type { TeamChange } from "../interfaces/TeamChange.ts";
import { toTeamParentUpdates } from "./toTeamParentUpdates.ts";
import { insertTeam } from "../repositories/insertTeam.ts";
import { checkTeamParent } from "./checkTeamParent.ts";
import { parentIdOf } from "./parentIdOf.ts";
import { teamRefusalError } from "./teamRefusalError.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Creates a team, a subteam when the document names a parent, writes its
 * SpiceDB relationships (`team#tenant`, `team#parent`) and emits
 * `platform.team.created`. Needs `platform.manage_teams` (`403`); an unknown
 * parent is `422`, a taken `externalId` `409`.
 */
export async function createTeam(context: RequestContext, input: CreateTeamInput): Promise<Team> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  orThrowHttpError(await assertTenantPermission(context, { permission: "platform.manage_teams" }));
  const { attributes, relationships } = input.document.data;
  const parentId = parentIdOf(relationships?.parent) ?? null;
  const change = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<TeamChange> => {
      const refusal = await checkTeamParent(context, { transaction, parentId });
      if (refusal !== undefined) return refusal;
      const team = await insertTeam(transaction, {
        id: createUuidV7(),
        name: attributes.name,
        description: attributes.description ?? "",
        externalId: attributes.externalId ?? null,
        parentId,
      });
      if (team === undefined) return { kind: "external_id_taken" };
      await enqueueRelationshipWrite(transaction, {
        updates: [
          {
            operation: "touch",
            relationship: {
              resource: { type: "team", id: team.id },
              relation: "tenant",
              subject: { type: "tenant", id: tenantId },
            },
          },
          ...toTeamParentUpdates({ teamId: team.id, from: null, to: parentId }),
        ],
      });
      await emitEvent(transaction, {
        type: "platform.team.created",
        actor: principalActorOf(context),
        data: { teamId: team.id },
      });
      await reserveQueuedRelationships(transaction);
      return { kind: "done", team };
    },
  });
  if (change.kind !== "done") throw teamRefusalError(change);
  await applyQueuedRelationships(context, { tenantId });
  return change.team;
}
