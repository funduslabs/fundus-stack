import { type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { TenantPermissionInput } from "../../../interfaces/TenantPermissionInput.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";

/**
 * The id of the request's tenant once the caller holds the tenant-wide
 * permission an operation needs (else `403` `permission_missing`,
 * `assertTenantPermission`).
 *
 * @param context - The request context.
 * @param input - The permission the operation needs.
 * @returns The id of the tenant, or why the request is refused.
 */
export async function permittedTenantIdOf(
  context: RequestContext,
  input: TenantPermissionInput,
): Promise<IResult<string, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const permitted = await assertTenantPermission(context, input);
  if (!permitted.isOk) return permitted;
  return ok(tenant.value.id);
}
