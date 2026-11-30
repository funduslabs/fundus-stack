import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceResult } from "../../../http/jsonApi/createResourceResult.ts";
import { toRoleResource } from "../mappers/toRoleResource.ts";
import { createRole } from "../services/createRole.ts";

/**
 * `POST /organization/roles`: creates a custom role.
 */
export const createRoleHandler: OperationHandler<"createRole"> = async (context, input) => {
  const role = await createRole(context, { document: input.body });
  return createResourceResult({ status: 201, resource: toRoleResource(context, role) });
};
