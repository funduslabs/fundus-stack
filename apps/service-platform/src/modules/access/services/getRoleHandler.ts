import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IJsonApiResource,
  type IOperationResult,
  parseFieldsets,
  parseInclude,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toIncludedPermissions } from "../../../services/toIncludedPermissions.ts";
import { toRoleResource } from "../../../services/toRoleResource.ts";
import { readRole } from "./readRole.ts";
import { ROLE_INCLUDES } from "./ROLE_INCLUDES.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IGetRoleRequest } from "../interfaces/IGetRoleRequest.ts";

/**
 * `GET /organization/roles/{id}`: one role, with its permissions when
 * `include=permissions`.
 *
 * @param context - The request.
 * @param input - The validated path and query.
 * @returns The response, or why the role cannot be read.
 */
export async function getRoleHandler(
  context: IRequestContext,
  input: IGetRoleRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const include = parseInclude({ value: input.query.include, allowed: ROLE_INCLUDES });
  if (!include.isOk) return include;
  const role = await readRole(context, { roleId: input.path.id });
  if (!role.isOk) return role;
  const included: IResult<IJsonApiResource[] | undefined, IRequestError> = include.value.includes(
    "permissions",
  )
    ? await toIncludedPermissions(context, { permissionIds: role.value.permissionIds })
    : ok(undefined);
  if (!included.isOk) return included;
  return ok(
    createResourceResult({
      status: 200,
      resource: toRoleResource(context, role.value),
      fieldsets: parseFieldsets(input.query),
      ...(included.value === undefined ? {} : { included: included.value }),
    }),
  );
}
