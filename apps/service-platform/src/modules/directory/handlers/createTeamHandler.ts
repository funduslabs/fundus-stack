import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceResult } from "../../../http/jsonApi/createResourceResult.ts";
import { toTeamResource } from "../mappers/toTeamResource.ts";
import { createTeam } from "../services/createTeam.ts";

/**
 * `POST /organization/teams`: creates a team or subteam.
 */
export const createTeamHandler: OperationHandler<"createTeam"> = async (context, input) => {
  const team = await createTeam(context, { document: input.body });
  return createResourceResult({ status: 201, resource: toTeamResource(context, team) });
};
