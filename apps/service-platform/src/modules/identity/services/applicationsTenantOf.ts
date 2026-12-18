import { err, type IResult } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { permissionMissingError } from "../../../errors/permissionMissingError.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { Tenant } from "../../../interfaces/Tenant.ts";
import { hasTenantPermission } from "../../../services/hasTenantPermission.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";

/**
 * The organization whose applications the request's principal may see and
 * block (`platform.manage_applications`).
 *
 * @param context - The context of the request.
 * @returns The tenant of the request, or `403` without the permission.
 */
export async function applicationsTenantOf(context: RequestContext): Promise<IResult<Tenant, IRequestError>> {
  const allowed = await hasTenantPermission(context, { permission: "platform.manage_applications" });
  if (!allowed.isOk) return allowed;
  if (!allowed.value) return err(permissionMissingError());
  return requestTenantOf(context);
}
