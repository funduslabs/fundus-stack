import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import { deleteTeam } from "./deleteTeam.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IDeleteTeamRequest } from "../interfaces/IDeleteTeamRequest.ts";

/**
 * `DELETE /organization/teams/{id}`: deletes a team without subteams.
 *
 * @param context - The request, with the caller and its tenant.
 * @param input - The id of the team, its expected version (`If-Match`) and the caller's access.
 * @returns The `204` answer, or why the team was not deleted.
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
