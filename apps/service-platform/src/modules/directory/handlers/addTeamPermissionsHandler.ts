import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { changeHolderAssignments } from "../services/changeHolderAssignments.ts";

/**
 * `POST /organization/teams/{id}/relationships/permissions`: gives permissions to a team, additively.
 */
export const addTeamPermissionsHandler: OperationHandler<"addTeamPermissions"> = async (context, input) => {
  await changeHolderAssignments(context, {
    holder: { type: "team", id: input.path.id },
    kind: "permission",
    operation: "give",
    entries: input.body.data,
  });
  return { status: 204 };
};
