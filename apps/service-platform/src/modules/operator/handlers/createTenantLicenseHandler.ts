import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceResult } from "../../../http/jsonApi/createResourceResult.ts";
import { licenseSeatsOf, toTenantLicenseResource } from "../../registry/index.ts";
import { createTenantLicense } from "../services/createTenantLicense.ts";

/**
 * `POST /tenants/{id}/licenses`: gives a tenant a license (operators).
 */
export const createTenantLicenseHandler: OperationHandler<"createTenantLicense"> = async (context, input) => {
  const license = await createTenantLicense(context, { tenantId: input.path.id, document: input.body });
  return createResourceResult({
    status: 201,
    resource: toTenantLicenseResource(context, { license, seats: await licenseSeatsOf(context, license) }),
  });
};
