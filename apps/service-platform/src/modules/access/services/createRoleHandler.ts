import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toRoleResource } from "../../../services/toRoleResource.ts";
import { createRole } from "./createRole.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ICreateRoleRequest } from "../interfaces/ICreateRoleRequest.ts";

/**
 * `POST /organization/roles`: creates a custom role.
 *
 * @param context - The request, whose tenant gets the role and whose caller is its actor.
 * @param input - The validated request, whose body names the role and its permissions.
 * @returns The `201` answer with the new role, or why it was not created.
 */
export async function createRoleHandler(
  context: IRequestContext,
  input: ICreateRoleRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const role = await createRole(context, { document: input.body });
  if (!role.isOk) return role;
  return ok(createResourceResult({ status: 201, resource: toRoleResource(context, role.value) }));
}
