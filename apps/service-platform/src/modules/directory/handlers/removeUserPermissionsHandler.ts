import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { changeHolderAssignments } from "../services/changeHolderAssignments.ts";

/**
 * `DELETE /organization/users/{id}/relationships/permissions`: takes permissions from a user.
 */
export const removeUserPermissionsHandler: OperationHandler<"removeUserPermissions"> = async (
  context,
  input,
) => {
  await changeHolderAssignments(context, {
    holder: { type: "user", id: input.path.id },
    kind: "permission",
    operation: "take",
    entries: input.body.data,
  });
  return { status: 204 };
};
