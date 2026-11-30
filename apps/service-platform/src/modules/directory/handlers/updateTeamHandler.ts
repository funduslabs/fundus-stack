import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceResult } from "../../../http/jsonApi/createResourceResult.ts";
import { toTeamResource } from "../mappers/toTeamResource.ts";
import { updateTeam } from "../services/updateTeam.ts";

/**
 * `PATCH /organization/teams/{id}`: changes or moves a team.
 */
export const updateTeamHandler: OperationHandler<"updateTeam"> = async (context, input) => {
  const team = await updateTeam(context, {
    teamId: input.path.id,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  return createResourceResult({ status: 200, resource: toTeamResource(context, team) });
};
