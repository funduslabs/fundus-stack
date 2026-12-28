import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toTeamResource } from "./toTeamResource.ts";
import { updateTeam } from "./updateTeam.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IUpdateTeamRequest } from "../interfaces/IUpdateTeamRequest.ts";

/**
 * `PATCH /organization/teams/{id}`: changes or moves a team.
 *
 * @param context - The request, with the caller and its tenant.
 * @param input - The id of the team, the change document, its expected version (`If-Match`) and the writes of access.
 * @returns The `200` answer with the changed team, or why it was not changed.
 */
export async function updateTeamHandler(
  context: IRequestContext,
  input: IUpdateTeamRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const team = await updateTeam(context, {
    access: input.access,
    teamId: input.path.id,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  if (!team.isOk) return team;
  return ok(createResourceResult({ status: 200, resource: toTeamResource(context, team.value) }));
}
