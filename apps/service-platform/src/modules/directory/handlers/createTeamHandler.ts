import { createResourceResult, type OperationResult } from "@fundusstack/server";
import { toTeamResource } from "../mappers/toTeamResource.ts";
import { createTeam } from "../services/createTeam.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { CreateTeamRequest } from "../interfaces/CreateTeamRequest.ts";

/**
 * `POST /organization/teams`: creates a team or subteam.
 */
export async function createTeamHandler(
  context: RequestContext,
  input: CreateTeamRequest,
): Promise<OperationResult> {
  const team = await createTeam(context, { document: input.body });
  return createResourceResult({ status: 201, resource: toTeamResource(context, team) });
}
