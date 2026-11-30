import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { changeHolderAssignments } from "../services/changeHolderAssignments.ts";

/**
 * `DELETE /organization/users/{id}/relationships/roles`: takes roles from a user.
 */
export const removeUserRolesHandler: OperationHandler<"removeUserRoles"> = async (context, input) => {
  await changeHolderAssignments(context, {
    holder: { type: "user", id: input.path.id },
    kind: "role",
    operation: "take",
    entries: input.body.data,
  });
  return { status: 204 };
};
