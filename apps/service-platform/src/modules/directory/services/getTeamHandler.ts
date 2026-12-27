import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  parseFieldsets,
  parseInclude,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toTeamResource } from "./toTeamResource.ts";
import { readTeam } from "./readTeam.ts";
import { TEAM_INCLUDES } from "./TEAM_INCLUDES.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IGetTeamRequest } from "../interfaces/IGetTeamRequest.ts";

/**
 * `GET /organization/teams/{id}`: one team. `include` is checked and
 * accepted; included resources follow with the relationships' owners.
 *
 * @param context - The request, with the caller and its tenant.
 * @param input - The id of the team and the `include` and `fields` parameters.
 * @returns The `200` answer with the team, or why it cannot be read.
 */
export async function getTeamHandler(
  context: IRequestContext,
  input: IGetTeamRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const include = parseInclude({ value: input.query.include, allowed: TEAM_INCLUDES });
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
