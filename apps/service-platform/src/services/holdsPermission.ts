import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";
import { hasResourcePermission } from "./hasResourcePermission.ts";
import type { IHoldsPermissionArgs } from "../interfaces/IHoldsPermissionArgs.ts";
import { tenantPermissionCheckOf } from "./tenantPermissionCheckOf.ts";

/**
 * Whether the request's principal holds a permission of the catalogue by
 * id in the request's tenant, product permissions included
 * (`notes.use` is `tenant#notes_use`, true only while the product is
 * enabled), and those of the tenant's customer services
 * (`tenantPermissionCheckOf`).
 *
 * @param context - The request context with the principal and the tenant.
 * @param input - The id of the permission, `<slug>.<name>`.
 * @returns Whether it is held, or the error of SpiceDB.
 */
export async function holdsPermission(
  context: IRequestContext,
  input: IHoldsPermissionArgs,
): Promise<IResult<boolean, IRequestError>> {
  const tenant = context.tenant;
  if (tenant === undefined) return ok(false);
  return hasResourcePermission(
    context,
    tenantPermissionCheckOf({ tenantId: tenant.id, permission: input.permissionId }),
  );
}
