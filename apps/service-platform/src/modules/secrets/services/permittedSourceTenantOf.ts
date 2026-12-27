import type { IResult } from "@fundusstack/platform-sdk/core";
import { ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";

/**
 * The tenant of the request, if the caller manages its secret sources
 * (`platform.manage_secrets`).
 *
 * @param context - The context of the request.
 * @returns The tenant, or `403`.
 */
export async function permittedSourceTenantOf(
  context: IRequestContext,
): Promise<IResult<ITenant, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const permitted = await assertTenantPermission(context, { permission: "platform.manage_secrets" });
  return permitted.isOk ? ok(tenant.value) : permitted;
}
