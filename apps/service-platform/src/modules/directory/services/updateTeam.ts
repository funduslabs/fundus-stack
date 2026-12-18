import type { IResult } from "@fundusstack/core";
import { checkDocumentId, type IRequestError } from "@fundusstack/server";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { Team } from "../interfaces/Team.ts";
import type { UpdateTeamInput } from "../interfaces/UpdateTeamInput.ts";
import { applyTeamUpdate } from "./applyTeamUpdate.ts";

/**
 * Changes a team or moves it to another parent (`platform.team.updated`). A parent
 * inside the team is `409` `team_cycle`, an unknown one `422`; fields the
 * team's connector maintains are `409` `managed_externally`. A refusal
 * rolls the transaction back.
 *
 * @param context - The context of the request.
 * @param input - The team, the document and `If-Match`.
 * @returns The team as stored, or why the change is refused.
 */
export async function updateTeam(
  context: RequestContext,
  input: UpdateTeamInput,
): Promise<IResult<Team, IRequestError>> {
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
