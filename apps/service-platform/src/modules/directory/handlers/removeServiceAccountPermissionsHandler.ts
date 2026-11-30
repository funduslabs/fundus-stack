import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { changeHolderAssignments } from "../services/changeHolderAssignments.ts";

/**
 * `DELETE /organization/service-accounts/{id}/relationships/permissions`: takes permissions from a service account.
 */
export const removeServiceAccountPermissionsHandler: OperationHandler<
  "removeServiceAccountPermissions"
> = async (context, input) => {
  await changeHolderAssignments(context, {
    holder: { type: "service_account", id: input.path.id },
    kind: "permission",
    operation: "take",
    entries: input.body.data,
  });
  return { status: 204 };
};
