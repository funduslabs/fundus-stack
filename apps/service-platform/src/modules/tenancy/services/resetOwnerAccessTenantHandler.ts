import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toTenantResource } from "./toTenantResource.ts";
import { resetOwnerAccessTenant } from "./resetOwnerAccessTenant.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IResetOwnerAccessTenantRequest } from "../interfaces/IResetOwnerAccessTenantRequest.ts";

/**
 * `POST /tenants/{id}/reset-owner-access`: the operator's break-glass
 * reset of a tenant owner's access.
 *
 * @param context - The request context.
 * @param input - The path and body of the request and the steps of the other modules.
 * @returns The response, or why the reset is refused.
 */
export async function resetOwnerAccessTenantHandler(
  context: IRequestContext,
  input: IResetOwnerAccessTenantRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const tenant = await resetOwnerAccessTenant(context, {
    directory: input.directory,
    tenantId: input.path.id,
    ...input.body.data.attributes,
    resetUserCredentials: input.resetUserCredentials,
  });
  if (!tenant.isOk) return tenant;
  return ok(createResourceResult({ status: 200, resource: toTenantResource(tenant.value) }));
}
