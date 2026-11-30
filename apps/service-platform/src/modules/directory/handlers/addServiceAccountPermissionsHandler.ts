import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { changeHolderAssignments } from "../services/changeHolderAssignments.ts";

/**
 * `POST /organization/service-accounts/{id}/relationships/permissions`: gives permissions to a service account, additively.
 */
export const addServiceAccountPermissionsHandler: OperationHandler<"addServiceAccountPermissions"> = async (
  context,
  input,
) => {
  await changeHolderAssignments(context, {
    holder: { type: "service_account", id: input.path.id },
    kind: "permission",
    operation: "give",
    entries: input.body.data,
  });
  return { status: 204 };
};
