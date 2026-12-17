import { createResourceResult, parseFieldsets, type OperationResult } from "@fundusstack/server";
import { parseInclude } from "../../../http/serverReaders.ts";
import { toIncludedPermissions } from "../../../services/toIncludedPermissions.ts";
import { toRoleResource } from "../../../services/toRoleResource.ts";
import { readRole } from "../services/readRole.ts";
import { roleIncludes } from "../services/roleIncludes.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { GetRoleRequest } from "../interfaces/GetRoleRequest.ts";

/**
 * `GET /organization/roles/{id}`: one role, with its permissions when
 * `include=permissions`.
 */
export async function getRoleHandler(
  context: RequestContext,
  input: GetRoleRequest,
): Promise<OperationResult> {
  const include = parseInclude({ value: input.query.include, allowed: roleIncludes });
  const role = await readRole(context, { roleId: input.path.id });
  return createResourceResult({
    status: 200,
    resource: toRoleResource(context, role),
    fieldsets: parseFieldsets(input.query),
    ...(include.includes("permissions")
      ? { included: await toIncludedPermissions(context, { permissionIds: role.permissionIds }) }
      : {}),
  });
}
