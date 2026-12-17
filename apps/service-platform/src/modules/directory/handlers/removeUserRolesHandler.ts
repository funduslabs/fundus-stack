import type { OperationResult } from "@fundusstack/server";
import { changeHolderAssignments } from "../services/changeHolderAssignments.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { RemoveUserRolesRequest } from "../interfaces/RemoveUserRolesRequest.ts";

/**
 * `DELETE /organization/users/{id}/relationships/roles`: takes roles from a user.
 */
export async function removeUserRolesHandler(
  context: RequestContext,
  input: RemoveUserRolesRequest,
): Promise<OperationResult> {
  await changeHolderAssignments(context, {
    access: input.access,
    holder: { type: "user", id: input.path.id },
    kind: "role",
    operation: "take",
    entries: input.body.data,
  });
  return { status: 204 };
}
