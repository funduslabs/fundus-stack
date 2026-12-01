import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { changeHolderAssignments } from "../services/changeHolderAssignments.ts";

/**
 * `POST /organization/users/{id}/relationships/roles`: gives roles to a user, additively.
 */
export const addUserRolesHandler: OperationHandler<"addUserRoles"> = async (context, input) => {
  await changeHolderAssignments(context, {
    holder: { type: "user", id: input.path.id },
    kind: "role",
    operation: "give",
    entries: input.body.data,
  });
  return { status: 204 };
};
