import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { toIncludedPermissions } from "../../../services/toIncludedPermissions.ts";
import type { IUserIncludes } from "../interfaces/IUserIncludes.ts";
import type { IUserIncludesOfArgs } from "../interfaces/IUserIncludesOfArgs.ts";
import { collectUserIncludes } from "./collectUserIncludes.ts";
import { includeVisibilityOf } from "./includeVisibilityOf.ts";

/**
 * The relationships and included resources `include` asks for on users:
 * their teams (seen with `platform.view_directory`), the roles and
 * permissions given to them directly and their effective permissions
 * (seen by the user itself and with `platform.view_access`). What the
 * caller may not see is left out.
 *
 * @param context - The context of the request.
 * @param input - The users and the requested relationships.
 * @returns The linkage and the included resources, or why they cannot be read.
 */
export async function userIncludesOf(
  context: IRequestContext,
  input: IUserIncludesOfArgs,
): Promise<IResult<IUserIncludes, IRequestError>> {
  if (input.include.length === 0 || input.users.length === 0)
    return ok({ relationships: new Map(), included: [] });
  const visibility = await includeVisibilityOf(context, input.include);
  if (!visibility.isOk) return visibility;
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const collected = await runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) =>
      collectUserIncludes(context, { transaction, resources: input.users, visibility: visibility.value }),
  });
  if (!collected.isOk) return collected;
  const { relationships, included, permissionIds } = collected.value;
  const permissions = await toIncludedPermissions(context, { permissionIds });
  if (!permissions.isOk) return permissions;
  return ok({ relationships, included: [...included, ...permissions.value] });
}
