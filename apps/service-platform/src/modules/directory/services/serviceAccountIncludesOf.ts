import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { toIncludedPermissions } from "../../../services/toIncludedPermissions.ts";
import type { IServiceAccountIncludes } from "../interfaces/IServiceAccountIncludes.ts";
import type { IServiceAccountIncludesOfArgs } from "../interfaces/IServiceAccountIncludesOfArgs.ts";
import { collectServiceAccountIncludes } from "./collectServiceAccountIncludes.ts";
import { includeVisibilityOf } from "./includeVisibilityOf.ts";

/**
 * The relationships and included resources `include` asks for on service
 * accounts: their owners and teams (seen with `platform.view_directory` or
 * by the account itself), the roles and permissions given to them directly
 * and their effective permissions (seen by the account itself and with
 * `platform.view_access`). What the caller may not see is left out.
 *
 * @param context - The context of the request.
 * @param input - The service accounts and the requested relationships.
 * @returns The linkage and the included resources, or why they cannot be read.
 */
export async function serviceAccountIncludesOf(
  context: IRequestContext,
  input: IServiceAccountIncludesOfArgs,
): Promise<IResult<IServiceAccountIncludes, IRequestError>> {
  if (input.include.length === 0 || input.serviceAccounts.length === 0) {
    return ok({ relationships: new Map(), included: [] });
  }
  const visibility = await includeVisibilityOf(context, input.include);
  if (!visibility.isOk) return visibility;
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const collected = await runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) =>
      collectServiceAccountIncludes(context, {
        transaction,
        resources: input.serviceAccounts,
        visibility: visibility.value,
      }),
  });
  if (!collected.isOk) return collected;
  const { relationships, included, permissionIds } = collected.value;
  const permissions = await toIncludedPermissions(context, { permissionIds });
  if (!permissions.isOk) return permissions;
  return ok({ relationships, included: [...included, ...permissions.value] });
}
