import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { changeHolderAssignments } from "../services/changeHolderAssignments.ts";

/**
 * `DELETE /organization/teams/{id}/relationships/roles`: takes roles from a team.
 */
export const removeTeamRolesHandler: OperationHandler<"removeTeamRoles"> = async (context, input) => {
  await changeHolderAssignments(context, {
    holder: { type: "team", id: input.path.id },
    kind: "role",
    operation: "take",
    entries: input.body.data,
  });
  return { status: 204 };
};
