import { type IResult, ok } from "@fundusstack/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server";
import { deleteRole } from "./deleteRole.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IDeleteRoleRequest } from "../interfaces/IDeleteRoleRequest.ts";

/**
 * `DELETE /organization/roles/{id}`: deletes a custom role and its assignments.
 */
export async function deleteRoleHandler(
  context: IRequestContext,
  input: IDeleteRoleRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const deleted = await deleteRole(context, { roleId: input.path.id, ifMatch: input.headers["if-match"] });
  return deleted.isOk ? ok({ status: 204 }) : deleted;
}
