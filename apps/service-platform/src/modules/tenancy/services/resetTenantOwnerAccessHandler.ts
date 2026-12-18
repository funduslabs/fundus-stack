import { type IResult, ok } from "@fundusstack/core";
import { createResourceResult, type OperationResult, type RequestError } from "@fundusstack/server";
import { toTenantResource } from "./toTenantResource.ts";
import { resetTenantOwnerAccess } from "./resetTenantOwnerAccess.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { ResetTenantOwnerAccessRequest } from "../interfaces/ResetTenantOwnerAccessRequest.ts";

/**
 * `POST /tenants/{id}/reset-owner-access`: the operator's break-glass
 * reset of a tenant owner's access.
 *
 * @param context - The request context.
 * @param input - The path and body of the request and the steps of the other modules.
 * @returns The response, or why the reset is refused.
 */
export async function resetTenantOwnerAccessHandler(
  context: RequestContext,
  input: ResetTenantOwnerAccessRequest,
): Promise<IResult<OperationResult, RequestError>> {
  const tenant = await resetTenantOwnerAccess(context, {
    directory: input.directory,
    tenantId: input.path.id,
    ...input.body.data.attributes,
    resetUserCredentials: input.resetUserCredentials,
  });
  if (!tenant.isOk) return tenant;
  return ok(createResourceResult({ status: 200, resource: toTenantResource(tenant.value) }));
}
