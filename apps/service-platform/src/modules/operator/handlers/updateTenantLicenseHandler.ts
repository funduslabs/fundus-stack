import { createResourceResult, type OperationResult } from "@fundusstack/server";
import { changeTenantLicense, licenseSeatsOf, toTenantLicenseResource } from "../../registry/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { UpdateTenantLicenseRequest } from "../interfaces/UpdateTenantLicenseRequest.ts";

/**
 * `PATCH /tenants/{id}/licenses/{licenseId}`: suspends a tenant's license
 * or lifts the suspension, changes its plan, dates or limits (operators).
 */
export async function updateTenantLicenseHandler(
  context: RequestContext,
  input: UpdateTenantLicenseRequest,
): Promise<OperationResult> {
  const license = await changeTenantLicense(context, {
    tenantId: input.path.id,
    licenseId: input.path.licenseId,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  return createResourceResult({
    status: 200,
    resource: toTenantLicenseResource(context, { license, seats: await licenseSeatsOf(context, license) }),
  });
}
