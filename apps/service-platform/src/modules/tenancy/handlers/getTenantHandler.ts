import { createResourceResult, parseFieldsets, type OperationResult } from "@fundusstack/server";
import { toTenantResource } from "../mappers/toTenantResource.ts";
import { readTenant } from "../services/readTenant.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { GetTenantRequest } from "../interfaces/GetTenantRequest.ts";

/**
 * `GET /tenants/{id}`: one tenant (operators), with the `ETag` of the whole
 * resource for a later `PATCH`.
 */
export async function getTenantHandler(
  context: RequestContext,
  input: GetTenantRequest,
): Promise<OperationResult> {
  const tenant = await readTenant(context, { tenantId: input.path.id });
  return createResourceResult({
    status: 200,
    resource: toTenantResource(context, tenant),
    fieldsets: parseFieldsets(input.query),
  });
}
