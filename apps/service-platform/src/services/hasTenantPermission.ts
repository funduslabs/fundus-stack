import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";
import { hasResourcePermission } from "./hasResourcePermission.ts";
import type { IRequiredTenantPermission } from "../interfaces/IRequiredTenantPermission.ts";
import { spiceDbPermissionOf } from "./spiceDbPermissionOf.ts";

/**
 * Whether the request's principal holds a tenant-wide right in the
 * request's tenant. Without a tenant it holds none.
 *
 * @param context - The request context with the principal and the tenant.
 * @param input - The tenant-wide permission, `<slug>.<name>`.
 * @returns Whether it is held, or the error of SpiceDB.
 */
export async function hasTenantPermission(
  context: IRequestContext,
  input: IRequiredTenantPermission,
): Promise<IResult<boolean, IRequestError>> {
  const tenant = context.tenant;
  if (tenant === undefined) return ok(false);
  return hasResourcePermission(context, {
    resource: { type: "tenant", id: tenant.id },
    permission: spiceDbPermissionOf(input.permission),
  });
}
