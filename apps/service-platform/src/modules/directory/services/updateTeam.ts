import type { IResult } from "@fundusstack/platform-sdk/core";
import { checkDocumentId, type IRequestError } from "@fundusstack/server-sdk/http";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { ITeam } from "../interfaces/ITeam.ts";
import type { IUpdateTeamArgs } from "../interfaces/IUpdateTeamArgs.ts";
import { applyTeamUpdate } from "./applyTeamUpdate.ts";

/**
 * Changes a team or moves it to another parent (`platform.team.updated`). A parent
 * inside the team is `409` `team_cycle`, an unknown one `422`, one that passes on
 * access the caller does not hold `403` `permission_not_held`; fields the
 * team's connector maintains are `409` `managed_externally`. A refusal
 * rolls the transaction back.
 *
 * @param context - The context of the request.
 * @param input - The team, the document, `If-Match` and the writes of access.
 * @returns The team as stored, or why the change is refused.
 */
export async function updateTeam(
  context: IRequestContext,
  input: IUpdateTeamArgs,
): Promise<IResult<ITeam, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const document = checkDocumentId({ documentId: input.document.data.id, resourceId: input.teamId });
  if (!document.isOk) return document;
  const tenantId = tenant.value.id;
  const team = await runTenantTransaction(context, {
    tenantId,
    work: (transaction) => applyTeamUpdate(context, { ...input, transaction }),
  });
  if (team.isOk) await applyQueuedRelationships(context, { tenantId });
  return team;
}
