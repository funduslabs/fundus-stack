import { createResourceResult } from "@fundusstack/server";
import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { toRoleResource } from "../mappers/toRoleResource.ts";
import { updateRole } from "../services/updateRole.ts";

/**
 * `PATCH /organization/roles/{id}`: renames a role or replaces its permissions.
 */
export const updateRoleHandler: OperationHandler<"updateRole"> = async (context, input) => {
  const role = await updateRole(context, {
    roleId: input.path.id,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  return createResourceResult({ status: 200, resource: toRoleResource(context, role) });
};
