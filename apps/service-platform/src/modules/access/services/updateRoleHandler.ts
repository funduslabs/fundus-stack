import { type IResult, ok } from "@fundusstack/core";
import { createResourceResult, type IOperationResult, type IRequestError } from "@fundusstack/server";
import { toRoleResource } from "../../../services/toRoleResource.ts";
import { updateRole } from "./updateRole.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { UpdateRoleRequest } from "../interfaces/UpdateRoleRequest.ts";

/**
 * `PATCH /organization/roles/{id}`: renames a role or replaces its permissions.
 */
export async function updateRoleHandler(
  context: RequestContext,
  input: UpdateRoleRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const role = await updateRole(context, {
    roleId: input.path.id,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  if (!role.isOk) return role;
  return ok(createResourceResult({ status: 200, resource: toRoleResource(context, role.value) }));
}
