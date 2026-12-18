import { type IResult, ok } from "@fundusstack/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server";
import { deleteTeam } from "./deleteTeam.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { DeleteTeamRequest } from "../interfaces/DeleteTeamRequest.ts";

/**
 * `DELETE /organization/teams/{id}`: deletes a team without subteams.
 */
export async function deleteTeamHandler(
  context: RequestContext,
  input: DeleteTeamRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const done = await deleteTeam(context, {
    access: input.access,
    teamId: input.path.id,
    ifMatch: input.headers["if-match"],
  });
  return done.isOk ? ok({ status: 204 }) : done;
}
