import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { deleteRole } from "../services/deleteRole.ts";

/**
 * `DELETE /organization/roles/{id}`: deletes a custom role and its assignments.
 */
export const deleteRoleHandler: OperationHandler<"deleteRole"> = async (context, input) => {
  await deleteRole(context, { roleId: input.path.id, ifMatch: input.headers["if-match"] });
  return { status: 204 };
};
