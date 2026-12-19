import { type IResult, ok } from "@fundusstack/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server";
import { deleteTeam } from "./deleteTeam.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IDeleteTeamRequest } from "../interfaces/IDeleteTeamRequest.ts";

/**
 * `DELETE /organization/teams/{id}`: deletes a team without subteams.
 */
export async function deleteTeamHandler(
  context: IRequestContext,
  input: IDeleteTeamRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const done = await deleteTeam(context, {
    access: input.access,
    teamId: input.path.id,
    ifMatch: input.headers["if-match"],
  });
  return done.isOk ? ok({ status: 204 }) : done;
}
