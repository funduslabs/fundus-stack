import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { giveTenantLicense, type License } from "../../registry/index.ts";
import { readTenant } from "../../tenancy/index.ts";
import type { CreateTenantLicenseInput } from "../interfaces/CreateTenantLicenseInput.ts";

/**
 * Gives an existing tenant a license as an operator (`giveTenantLicense`);
 * an unknown tenant is `404`.
 */
export async function createTenantLicense(
  context: RequestContext,
  input: CreateTenantLicenseInput,
): Promise<License> {
  const tenant = await readTenant(context, input);
  return giveTenantLicense(context, { tenantId: tenant.id, document: input.document });
}
