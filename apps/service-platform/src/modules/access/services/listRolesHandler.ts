import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  applySparseFieldsets,
  createCollectionDocument,
  type IJsonApiResource,
  type IOperationResult,
  parseFieldsets,
  parseInclude,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toIncludedPermissions } from "../../../services/toIncludedPermissions.ts";
import { toRoleResource } from "../../../services/toRoleResource.ts";
import { listRoles } from "./listRoles.ts";
import { ROLE_INCLUDES } from "./ROLE_INCLUDES.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IListRolesRequest } from "../interfaces/IListRolesRequest.ts";

/**
 * `GET /organization/roles`: a page of the organization's roles, with
 * their permissions when `include=permissions`.
 *
 * @param context - The request.
 * @param input - The validated query.
 * @returns The response, or why the roles cannot be read.
 */
export async function listRolesHandler(
  context: IRequestContext,
  input: IListRolesRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const include = parseInclude({ value: input.query.include, allowed: ROLE_INCLUDES });
  if (!include.isOk) return include;
  const listed = await listRoles(context, input.query);
  if (!listed.isOk) return listed;
  const page = listed.value;
  const fieldsets = parseFieldsets(input.query);
  const included: IResult<IJsonApiResource[] | undefined, IRequestError> = include.value.includes(
    "permissions",
  )
    ? await toIncludedPermissions(context, { permissionIds: page.rows.flatMap((role) => role.permissionIds) })
    : ok(undefined);
  if (!included.isOk) return included;
  return ok({
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((role) =>
        applySparseFieldsets({ resource: toRoleResource(context, role), fieldsets }),
      ),
      url: context.url,
      ...(included.value === undefined ? {} : { included: included.value }),
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  });
}
