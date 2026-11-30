import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceResult } from "../../../http/jsonApi/createResourceResult.ts";
import { parseFieldsets } from "../../../http/jsonApi/parseFieldsets.ts";
import { parseInclude } from "../../../http/jsonApi/parseInclude.ts";
import { toIncludedPermissions } from "../mappers/toIncludedPermissions.ts";
import { toRoleResource } from "../mappers/toRoleResource.ts";
import { readRole } from "../services/readRole.ts";
import { roleIncludes } from "../services/roleIncludes.ts";

/**
 * `GET /organization/roles/{id}`: one role, with its permissions when
 * `include=permissions`.
 */
export const getRoleHandler: OperationHandler<"getRole"> = async (context, input) => {
  const include = parseInclude({ value: input.query.include, allowed: roleIncludes });
  const role = await readRole(context, { roleId: input.path.id });
  return createResourceResult({
    status: 200,
    resource: toRoleResource(context, role),
    fieldsets: parseFieldsets(input.query),
    ...(include.includes("permissions")
      ? { included: toIncludedPermissions(context, role.permissionIds) }
      : {}),
  });
};
