import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import { deleteRole } from "./deleteRole.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IDeleteRoleRequest } from "../interfaces/IDeleteRoleRequest.ts";

/**
 * `DELETE /organization/roles/{id}`: deletes a custom role and its assignments.
 *
 * @param context - The request, whose tenant holds the role and whose caller is the actor.
 * @param input - The validated request: the role id and the `If-Match` version.
 * @returns The `204` answer, or why the role was not deleted.
 */
export async function deleteRoleHandler(
  context: IRequestContext,
  input: IDeleteRoleRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const deleted = await deleteRole(context, { roleId: input.path.id, ifMatch: input.headers["if-match"] });
  return deleted.isOk ? ok({ status: 204 }) : deleted;
}
