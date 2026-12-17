import type { OperationResult } from "@fundusstack/server";
import { changeHolderAssignments } from "../services/changeHolderAssignments.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { AddUserPermissionsRequest } from "../interfaces/AddUserPermissionsRequest.ts";

/**
 * `POST /organization/users/{id}/relationships/permissions`: gives permissions to a user, additively.
 */
export async function addUserPermissionsHandler(
  context: RequestContext,
  input: AddUserPermissionsRequest,
): Promise<OperationResult> {
  await changeHolderAssignments(context, {
    access: input.access,
    holder: { type: "user", id: input.path.id },
    kind: "permission",
    operation: "give",
    entries: input.body.data,
  });
  return { status: 204 };
}
