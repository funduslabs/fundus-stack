import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { changeHolderAssignments } from "../services/changeHolderAssignments.ts";

/**
 * `DELETE /organization/teams/{id}/relationships/permissions`: takes permissions from a team.
 */
export const removeTeamPermissionsHandler: OperationHandler<"removeTeamPermissions"> = async (
  context,
  input,
) => {
  await changeHolderAssignments(context, {
    holder: { type: "team", id: input.path.id },
    kind: "permission",
    operation: "take",
    entries: input.body.data,
  });
  return { status: 204 };
};
