import { assertDocumentId } from "../../../http/serverReaders.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { applyQueuedRelationships } from "../../../shared/outbox/applyQueuedRelationships.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { Team } from "../interfaces/Team.ts";
import type { UpdateTeamInput } from "../interfaces/UpdateTeamInput.ts";
import { applyTeamUpdate } from "./applyTeamUpdate.ts";
import { teamRefusalError } from "./teamRefusalError.ts";

/**
 * Changes a team or moves it to another parent (`platform.team.updated`). A parent
 * inside the team is `409` `team_cycle`, an unknown one `422`; fields the
 * team's connector maintains are `409` `managed_externally`. Refusals are
 * thrown after the transaction.
 */
export async function updateTeam(context: RequestContext, input: UpdateTeamInput): Promise<Team> {
  const tenantId = requestTenantOf(context).id;
  assertDocumentId({ documentId: input.document.data.id, resourceId: input.teamId });
  const change = await withTenantTransaction(context, {
    tenantId,
    work: (transaction) => applyTeamUpdate(context, { ...input, transaction }),
  });
  if (change.kind !== "done") throw teamRefusalError(change);
  await applyQueuedRelationships(context, { tenantId });
  return change.team;
}
