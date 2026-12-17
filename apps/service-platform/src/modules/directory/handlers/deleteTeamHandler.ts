import type { OperationResult } from "@fundusstack/server";
import { deleteTeam } from "../services/deleteTeam.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { DeleteTeamRequest } from "../interfaces/DeleteTeamRequest.ts";

/**
 * `DELETE /organization/teams/{id}`: deletes a team without subteams.
 */
export async function deleteTeamHandler(
  context: RequestContext,
  input: DeleteTeamRequest,
): Promise<OperationResult> {
  await deleteTeam(context, {
    access: input.access,
    teamId: input.path.id,
    ifMatch: input.headers["if-match"],
  });
  return { status: 204 };
}
