import { type IResult, ok } from "@fundusstack/core";
import {
  createResourceResult,
  type IOperationResult,
  parseFieldsets,
  parseInclude,
  type IRequestError,
} from "@fundusstack/server";
import { toTeamResource } from "./toTeamResource.ts";
import { readTeam } from "./readTeam.ts";
import { teamIncludes } from "./teamIncludes.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { GetTeamRequest } from "../interfaces/GetTeamRequest.ts";

/**
 * `GET /organization/teams/{id}`: one team. `include` is checked and
 * accepted; included resources follow with the relationships' owners.
 */
export async function getTeamHandler(
  context: RequestContext,
  input: GetTeamRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const include = parseInclude({ value: input.query.include, allowed: teamIncludes });
  if (!include.isOk) return include;
  const team = await readTeam(context, { teamId: input.path.id });
  if (!team.isOk) return team;
  return ok(
    createResourceResult({
      status: 200,
      resource: toTeamResource(context, team.value),
      fieldsets: parseFieldsets(input.query),
    }),
  );
}
