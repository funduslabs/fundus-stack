import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceResult } from "../../../http/jsonApi/createResourceResult.ts";
import { changeTenantLicense, licenseSeatsOf, toTenantLicenseResource } from "../../registry/index.ts";

/**
 * `PATCH /tenants/{id}/licenses/{licenseId}`: suspends a tenant's license
 * or lifts the suspension, changes its plan, dates or limits (operators).
 */
export const updateTenantLicenseHandler: OperationHandler<"updateTenantLicense"> = async (context, input) => {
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
};
