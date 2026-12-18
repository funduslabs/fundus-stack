import { type IResult, ok } from "@fundusstack/core";
import { createResourceResult, type IOperationResult, type IRequestError } from "@fundusstack/server";
import { toTeamResource } from "./toTeamResource.ts";
import { updateTeam } from "./updateTeam.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { UpdateTeamRequest } from "../interfaces/UpdateTeamRequest.ts";

/**
 * `PATCH /organization/teams/{id}`: changes or moves a team.
 */
export async function updateTeamHandler(
  context: RequestContext,
  input: UpdateTeamRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const team = await updateTeam(context, {
    teamId: input.path.id,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  if (!team.isOk) return team;
  return ok(createResourceResult({ status: 200, resource: toTeamResource(context, team.value) }));
}
