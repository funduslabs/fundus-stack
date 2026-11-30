import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceResult } from "../../../http/jsonApi/createResourceResult.ts";
import { parseFieldsets } from "../../../http/jsonApi/parseFieldsets.ts";
import { parseInclude } from "../../../http/jsonApi/parseInclude.ts";
import { toTeamResource } from "../mappers/toTeamResource.ts";
import { readTeam } from "../services/readTeam.ts";
import { teamIncludes } from "../services/teamIncludes.ts";

/**
 * `GET /organization/teams/{id}`: one team. `include` is checked and
 * accepted; included resources follow with the relationships' owners.
 */
export const getTeamHandler: OperationHandler<"getTeam"> = async (context, input) => {
  parseInclude({ value: input.query.include, allowed: teamIncludes });
  return createResourceResult({
    status: 200,
    resource: toTeamResource(context, await readTeam(context, { teamId: input.path.id })),
    fieldsets: parseFieldsets(input.query),
  });
};
