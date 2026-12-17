import { createResourceResult, type OperationResult } from "@fundusstack/server";
import { toRoleResource } from "../../../services/toRoleResource.ts";
import { updateRole } from "../services/updateRole.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { UpdateRoleRequest } from "../interfaces/UpdateRoleRequest.ts";

/**
 * `PATCH /organization/roles/{id}`: renames a role or replaces its permissions.
 */
export async function updateRoleHandler(
  context: RequestContext,
  input: UpdateRoleRequest,
): Promise<OperationResult> {
  const role = await updateRole(context, {
    roleId: input.path.id,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  return createResourceResult({ status: 200, resource: toRoleResource(context, role) });
}
