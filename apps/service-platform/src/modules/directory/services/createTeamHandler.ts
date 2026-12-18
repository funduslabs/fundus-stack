import { type IResult, ok } from "@fundusstack/core";
import { createResourceResult, type IOperationResult, type IRequestError } from "@fundusstack/server";
import { toTeamResource } from "./toTeamResource.ts";
import { createTeam } from "./createTeam.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { CreateTeamRequest } from "../interfaces/CreateTeamRequest.ts";

/**
 * `POST /organization/teams`: creates a team or subteam.
 */
export async function createTeamHandler(
  context: RequestContext,
  input: CreateTeamRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const team = await createTeam(context, { document: input.body });
  if (!team.isOk) return team;
  return ok(createResourceResult({ status: 201, resource: toTeamResource(context, team.value) }));
}
