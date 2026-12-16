import { createResourceResult, parseFieldsets, type OperationResult } from "@fundusstack/server";
import { parseInclude } from "../../../http/serverReaders.ts";
import { toTeamResource } from "../mappers/toTeamResource.ts";
import { readTeam } from "../services/readTeam.ts";
import { teamIncludes } from "../services/teamIncludes.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { GetTeamRequest } from "../interfaces/GetTeamRequest.ts";

/**
 * `GET /organization/teams/{id}`: one team. `include` is checked and
 * accepted; included resources follow with the relationships' owners.
 */
export async function getTeamHandler(
  context: RequestContext,
  input: GetTeamRequest,
): Promise<OperationResult> {
  parseInclude({ value: input.query.include, allowed: teamIncludes });
  return createResourceResult({
    status: 200,
    resource: toTeamResource(context, await readTeam(context, { teamId: input.path.id })),
    fieldsets: parseFieldsets(input.query),
  });
}
