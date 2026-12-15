import type { OperationResult } from "@fundusstack/server";
import { deleteRole } from "../services/deleteRole.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { DeleteRoleRequest } from "../interfaces/DeleteRoleRequest.ts";

/**
 * `DELETE /organization/roles/{id}`: deletes a custom role and its assignments.
 */
export async function deleteRoleHandler(
  context: RequestContext,
  input: DeleteRoleRequest,
): Promise<OperationResult> {
  await deleteRole(context, { roleId: input.path.id, ifMatch: input.headers["if-match"] });
  return { status: 204 };
}
