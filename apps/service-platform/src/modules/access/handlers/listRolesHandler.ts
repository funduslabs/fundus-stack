import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { applySparseFieldsets } from "../../../http/jsonApi/applySparseFieldsets.ts";
import { createCollectionDocument } from "../../../http/jsonApi/createCollectionDocument.ts";
import { parseFieldsets } from "../../../http/jsonApi/parseFieldsets.ts";
import { parseInclude } from "../../../http/jsonApi/parseInclude.ts";
import { toIncludedPermissions } from "../mappers/toIncludedPermissions.ts";
import { toRoleResource } from "../mappers/toRoleResource.ts";
import { listRoles } from "../services/listRoles.ts";
import { roleIncludes } from "../services/roleIncludes.ts";

/**
 * `GET /organization/roles`: a page of the organization's roles, with
 * their permissions when `include=permissions`.
 */
export const listRolesHandler: OperationHandler<"listRoles"> = async (context, input) => {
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
            included: toIncludedPermissions(
              context,
              page.rows.flatMap((role) => role.permissionIds),
            ),
          }
        : {}),
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  };
};
