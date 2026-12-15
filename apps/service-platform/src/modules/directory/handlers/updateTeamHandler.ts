import { createResourceResult, type OperationResult } from "@fundusstack/server";
import { toTeamResource } from "../mappers/toTeamResource.ts";
import { updateTeam } from "../services/updateTeam.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { UpdateTeamRequest } from "../interfaces/UpdateTeamRequest.ts";

/**
 * `PATCH /organization/teams/{id}`: changes or moves a team.
 */
export async function updateTeamHandler(
  context: RequestContext,
  input: UpdateTeamRequest,
): Promise<OperationResult> {
  const team = await updateTeam(context, {
    teamId: input.path.id,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  return createResourceResult({ status: 200, resource: toTeamResource(context, team) });
}
