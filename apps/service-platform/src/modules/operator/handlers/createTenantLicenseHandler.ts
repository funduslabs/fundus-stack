import { createResourceResult, type OperationResult } from "@fundusstack/server";
import { licenseSeatsOf, toTenantLicenseResource } from "../../registry/index.ts";
import { createTenantLicense } from "../services/createTenantLicense.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { CreateTenantLicenseRequest } from "../interfaces/CreateTenantLicenseRequest.ts";

/**
 * `POST /tenants/{id}/licenses`: gives a tenant a license (operators).
 */
export async function createTenantLicenseHandler(
  context: RequestContext,
  input: CreateTenantLicenseRequest,
): Promise<OperationResult> {
  const license = await createTenantLicense(context, { tenantId: input.path.id, document: input.body });
  return createResourceResult({
    status: 201,
    resource: toTenantLicenseResource(context, { license, seats: await licenseSeatsOf(context, license) }),
  });
}
