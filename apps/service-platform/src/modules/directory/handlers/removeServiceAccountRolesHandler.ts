import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { changeHolderAssignments } from "../services/changeHolderAssignments.ts";

/**
 * `DELETE /organization/service-accounts/{id}/relationships/roles`: takes roles from a service account.
 */
export const removeServiceAccountRolesHandler: OperationHandler<"removeServiceAccountRoles"> = async (
  context,
  input,
) => {
  await changeHolderAssignments(context, {
    holder: { type: "service_account", id: input.path.id },
    kind: "role",
    operation: "take",
    entries: input.body.data,
  });
  return { status: 204 };
};
