import type { OperationResult } from "@fundusstack/server";
import { changeHolderAssignments } from "../services/changeHolderAssignments.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { RemoveUserPermissionsRequest } from "../interfaces/RemoveUserPermissionsRequest.ts";

/**
 * `DELETE /organization/users/{id}/relationships/permissions`: takes permissions from a user.
 */
export async function removeUserPermissionsHandler(
  context: RequestContext,
  input: RemoveUserPermissionsRequest,
): Promise<OperationResult> {
  await changeHolderAssignments(context, {
    access: input.access,
    holder: { type: "user", id: input.path.id },
    kind: "permission",
    operation: "take",
    entries: input.body.data,
  });
  return { status: 204 };
}
