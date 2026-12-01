import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { toAssignedIdentifier } from "../../access/index.ts";
import { readHolderAssignments } from "../services/readHolderAssignments.ts";

/**
 * `GET /organization/service-accounts/{id}/relationships/permissions`: the permissions of a service account (linkage, direct assignments only).
 */
export const listServiceAccountPermissionsHandler: OperationHandler<"listServiceAccountPermissions"> = async (
  context,
  input,
) => {
  const assignments = await readHolderAssignments(context, {
    holder: { type: "service_account", id: input.path.id },
    kind: "permission",
  });
  return {
    status: 200,
    document: { data: assignments.map((assignment) => toAssignedIdentifier(assignment)) },
  };
};
