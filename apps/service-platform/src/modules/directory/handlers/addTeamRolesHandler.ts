import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { changeHolderAssignments } from "../services/changeHolderAssignments.ts";

/**
 * `POST /organization/teams/{id}/relationships/roles`: gives roles to a team, additively.
 */
export const addTeamRolesHandler: OperationHandler<"addTeamRoles"> = async (context, input) => {
  await changeHolderAssignments(context, {
    holder: { type: "team", id: input.path.id },
    kind: "role",
    operation: "give",
    entries: input.body.data,
  });
  return { status: 204 };
};
