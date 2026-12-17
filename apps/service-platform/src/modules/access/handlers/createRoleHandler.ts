import { createResourceResult, type OperationResult } from "@fundusstack/server";
import { toRoleResource } from "../../../services/toRoleResource.ts";
import { createRole } from "../services/createRole.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { CreateRoleRequest } from "../interfaces/CreateRoleRequest.ts";

/**
 * `POST /organization/roles`: creates a custom role.
 */
export async function createRoleHandler(
  context: RequestContext,
  input: CreateRoleRequest,
): Promise<OperationResult> {
  const role = await createRole(context, { document: input.body });
  return createResourceResult({ status: 201, resource: toRoleResource(context, role) });
}
