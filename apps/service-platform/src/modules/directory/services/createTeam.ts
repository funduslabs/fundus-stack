import { createUuidV7, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { ICreateTeamArgs } from "../interfaces/ICreateTeamArgs.ts";
import type { INewTeam } from "../interfaces/INewTeam.ts";
import type { ITeam } from "../interfaces/ITeam.ts";
import { toTeamParentUpdates } from "./toTeamParentUpdates.ts";
import { insertTeam } from "../repositories/insertTeam.ts";
import { checkTeamParent } from "./checkTeamParent.ts";
import { externalIdTakenError } from "./externalIdTakenError.ts";
import { parentIdOf } from "./parentIdOf.ts";

/**
 * Creates a team, a subteam when the document names a parent, writes its
 * SpiceDB relationships (`team#tenant`, `team#parent`) and emits
 * `platform.team.created`. Needs `platform.manage_teams` (`403`); an unknown
 * parent is `422`, a taken `externalId` `409`.
 *
 * @param context - The context of the request.
 * @param input - The validated document.
 * @returns The new team, or why it was not created.
 */
export async function createTeam(
  context: IRequestContext,
  input: ICreateTeamArgs,
): Promise<IResult<ITeam, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const permitted = await assertTenantPermission(context, { permission: "platform.manage_teams" });
  if (!permitted.isOk) return permitted;
  const parent = parentIdOf(input.document.data.relationships?.parent);
  if (!parent.isOk) return parent;
  const tenantId = tenant.value.id;
  const { attributes } = input.document.data;
  const newTeam = {
    id: createUuidV7(),
    name: attributes.name,
    description: attributes.description ?? "",
    externalId: attributes.externalId ?? null,
    parentId: parent.value ?? null,
  };
  const team = await runTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const checked = await checkTeamParent(context, { transaction, parentId: newTeam.parentId });
      if (!checked.isOk) return checked;
      return storeTeam(context, transaction, newTeam);
    },
  });
  if (team.isOk) await applyQueuedRelationships(context, { tenantId });
  return team;
}

/** Inserts the team, queues its relationships and emits `platform.team.created`. */
async function storeTeam(
  context: IRequestContext,
  transaction: ITenantTransaction,
  newTeam: INewTeam,
): Promise<IResult<ITeam, IRequestError>> {
  const team = await insertTeam(transaction, newTeam);
  if (team === undefined) return err(externalIdTakenError("team"));
  await enqueueRelationshipWrite(transaction, {
    resource: { type: "team", id: team.id },
    updates: [
      {
        operation: "touch",
        relationship: {
          resource: { type: "team", id: team.id },
          relation: "tenant",
          subject: { type: "tenant", id: transaction.tenantId },
        },
      },
      ...toTeamParentUpdates({ teamId: team.id, from: null, to: team.parentId }),
    ],
  });
  await emitEvent(transaction, {
    type: "platform.team.created",
    actor: principalActorOf(context),
    data: { teamId: team.id },
  });
  await reserveQueuedRelationships(transaction);
  return ok(team);
}
