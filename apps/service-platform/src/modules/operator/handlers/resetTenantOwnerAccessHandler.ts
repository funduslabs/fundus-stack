import { createResourceResult, type OperationResult } from "@fundusstack/server";
import { toTenantResource } from "../../tenancy/index.ts";
import { resetTenantOwnerAccess } from "../services/resetTenantOwnerAccess.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ResetTenantOwnerAccessRequest } from "../interfaces/ResetTenantOwnerAccessRequest.ts";

/**
 * `POST /tenants/{id}/reset-owner-access`: the operator's break-glass
 * reset of a tenant owner's access.
 */
export async function resetTenantOwnerAccessHandler(
  context: RequestContext,
  input: ResetTenantOwnerAccessRequest,
): Promise<OperationResult> {
  const tenant = await resetTenantOwnerAccess(context, {
    tenantId: input.path.id,
    ...input.body.data.attributes,
  });
  return createResourceResult({ status: 200, resource: toTenantResource(context, tenant) });
}
