import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { deleteTeam } from "../services/deleteTeam.ts";

/**
 * `DELETE /organization/teams/{id}`: deletes a team without subteams.
 */
export const deleteTeamHandler: OperationHandler<"deleteTeam"> = async (context, input) => {
  await deleteTeam(context, { teamId: input.path.id, ifMatch: input.headers["if-match"] });
  return { status: 204 };
};
