import { createResourceResult, parseFieldsets, type OperationResult } from "@fundusstack/server";
import { parseInclude } from "../../../services/parseInclude.ts";
import { toIncludedPermissions } from "../../../services/toIncludedPermissions.ts";
import { toRoleResource } from "../../../services/toRoleResource.ts";
import { readRole } from "./readRole.ts";
import { roleIncludes } from "./roleIncludes.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { GetRoleRequest } from "../interfaces/GetRoleRequest.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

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
      ? {
          included: orThrowHttpError(
            await toIncludedPermissions(context, { permissionIds: role.permissionIds }),
          ),
        }
      : {}),
  });
}
