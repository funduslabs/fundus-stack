import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { toAssignedIdentifier } from "../../access/index.ts";
import { readHolderAssignments } from "../services/readHolderAssignments.ts";

/**
 * `GET /organization/users/{id}/relationships/permissions`: the permissions given to a user (linkage, direct assignments only).
 */
export const listUserPermissionsHandler: OperationHandler<"listUserPermissions"> = async (context, input) => {
  const assignments = await readHolderAssignments(context, {
    holder: { type: "user", id: input.path.id },
    kind: "permission",
  });
  return {
    status: 200,
    document: { data: assignments.map((assignment) => toAssignedIdentifier(assignment)) },
  };
};
