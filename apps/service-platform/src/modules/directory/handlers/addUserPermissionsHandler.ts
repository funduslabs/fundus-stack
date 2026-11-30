import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { changeHolderAssignments } from "../services/changeHolderAssignments.ts";

/**
 * `POST /organization/users/{id}/relationships/permissions`: gives permissions to a user, additively.
 */
export const addUserPermissionsHandler: OperationHandler<"addUserPermissions"> = async (context, input) => {
  await changeHolderAssignments(context, {
    holder: { type: "user", id: input.path.id },
    kind: "permission",
    operation: "give",
    entries: input.body.data,
  });
  return { status: 204 };
};
