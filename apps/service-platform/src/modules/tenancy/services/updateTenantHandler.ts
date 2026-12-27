import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toTenantResource } from "./toTenantResource.ts";
import { updateTenant } from "./updateTenant.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IUpdateTenantRequest } from "../interfaces/IUpdateTenantRequest.ts";

/**
 * `PATCH /tenants/{id}`: renames, suspends or reactivates a tenant (operators).
 *
 * @param context - The request context.
 * @param input - The path, headers and body of the request.
 * @returns The response, or why the change is refused.
 */
export async function updateTenantHandler(
  context: IRequestContext,
  input: IUpdateTenantRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const tenant = await updateTenant(context, {
    tenantId: input.path.id,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  if (!tenant.isOk) return tenant;
  return ok(createResourceResult({ status: 200, resource: toTenantResource(tenant.value) }));
}
