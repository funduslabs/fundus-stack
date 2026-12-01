import { createResourceResult, type OperationResult } from "@fundusstack/server";
import { toTenantResource } from "../mappers/toTenantResource.ts";
import { updateTenant } from "../services/updateTenant.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { UpdateTenantRequest } from "../interfaces/UpdateTenantRequest.ts";

/**
 * `PATCH /tenants/{id}`: renames, suspends or reactivates a tenant (operators).
 */
export async function updateTenantHandler(
  context: RequestContext,
  input: UpdateTenantRequest,
): Promise<OperationResult> {
  const tenant = await updateTenant(context, {
    tenantId: input.path.id,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  return createResourceResult({ status: 200, resource: toTenantResource(context, tenant) });
}
