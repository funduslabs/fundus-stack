import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type OperationResult,
} from "@fundusstack/server";
import { parseInclude } from "../../../services/parseInclude.ts";
import { toIncludedPermissions } from "../../../services/toIncludedPermissions.ts";
import { toRoleResource } from "../../../services/toRoleResource.ts";
import { listRoles } from "./listRoles.ts";
import { roleIncludes } from "./roleIncludes.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { ListRolesRequest } from "../interfaces/ListRolesRequest.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * `GET /organization/roles`: a page of the organization's roles, with
 * their permissions when `include=permissions`.
 */
export async function listRolesHandler(
  context: RequestContext,
  input: ListRolesRequest,
): Promise<OperationResult> {
  const include = parseInclude({ value: input.query.include, allowed: roleIncludes });
  const page = await listRoles(context, input.query);
  const fieldsets = parseFieldsets(input.query);
  return {
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((role) =>
        applySparseFieldsets({ resource: toRoleResource(context, role), fieldsets }),
      ),
      url: context.url,
      ...(include.includes("permissions")
        ? {
            included: orThrowHttpError(
              await toIncludedPermissions(context, {
                permissionIds: page.rows.flatMap((role) => role.permissionIds),
              }),
            ),
          }
        : {}),
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  };
}
