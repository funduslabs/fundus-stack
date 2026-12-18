import { type IResult, ok } from "@fundusstack/core";
import type { OperationResult, RequestError } from "@fundusstack/server";
import { deleteRole } from "./deleteRole.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { DeleteRoleRequest } from "../interfaces/DeleteRoleRequest.ts";

/**
 * `DELETE /organization/roles/{id}`: deletes a custom role and its assignments.
 */
export async function deleteRoleHandler(
  context: RequestContext,
  input: DeleteRoleRequest,
): Promise<IResult<OperationResult, RequestError>> {
  const deleted = await deleteRole(context, { roleId: input.path.id, ifMatch: input.headers["if-match"] });
  return deleted.isOk ? ok({ status: 204 }) : deleted;
}
