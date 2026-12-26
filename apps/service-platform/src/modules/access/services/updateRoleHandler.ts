import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toRoleResource } from "../../../services/toRoleResource.ts";
import { updateRole } from "./updateRole.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IUpdateRoleRequest } from "../interfaces/IUpdateRoleRequest.ts";

/**
 * `PATCH /organization/roles/{id}`: renames a role or replaces its permissions.
 *
 * @param context - The request, whose tenant holds the role and whose caller is the actor.
 * @param input - The validated request: the role id, the changes and the `If-Match` version.
 * @returns The `200` answer with the changed role, or why it was not changed.
 */
export async function updateRoleHandler(
  context: IRequestContext,
  input: IUpdateRoleRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const role = await updateRole(context, {
    roleId: input.path.id,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  if (!role.isOk) return role;
  return ok(createResourceResult({ status: 200, resource: toRoleResource(context, role.value) }));
}
