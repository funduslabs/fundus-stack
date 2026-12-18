import { type IResult, ok } from "@fundusstack/core";
import { createResourceResult, type IOperationResult, type IRequestError } from "@fundusstack/server";
import { toRoleResource } from "../../../services/toRoleResource.ts";
import { createRole } from "./createRole.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { CreateRoleRequest } from "../interfaces/CreateRoleRequest.ts";

/**
 * `POST /organization/roles`: creates a custom role.
 */
export async function createRoleHandler(
  context: RequestContext,
  input: CreateRoleRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const role = await createRole(context, { document: input.body });
  if (!role.isOk) return role;
  return ok(createResourceResult({ status: 201, resource: toRoleResource(context, role.value) }));
}
