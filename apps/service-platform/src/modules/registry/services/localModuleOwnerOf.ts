import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { ILocalModuleOwner } from "../interfaces/ILocalModuleOwner.ts";
import { localModuleUserOf } from "./localModuleUserOf.ts";

/**
 * The tenant and the user of a request on local modules, after the checks
 * every such operation makes: the caller holds `platform.develop_modules`
 * (else `403` `permission_missing`) and is a signed-in user (else `403`
 * `forbidden`, `localModuleUserOf`).
 *
 * @param context - The request context.
 * @returns The tenant and the user, or why the request is refused.
 */
export async function localModuleOwnerOf(
  context: IRequestContext,
): Promise<IResult<ILocalModuleOwner, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const permitted = await assertTenantPermission(context, { permission: "platform.develop_modules" });
  if (!permitted.isOk) return permitted;
  const userId = localModuleUserOf(context);
  if (!userId.isOk) return userId;
  return ok({ tenantId: tenant.value.id, userId: userId.value });
}
