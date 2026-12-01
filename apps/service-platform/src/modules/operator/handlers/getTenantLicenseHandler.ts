import {
  createResourceResult,
  parseFieldsets,
  parseInclude,
  type OperationResult,
} from "@fundusstack/server";
import {
  includedProductsOf,
  licenseSeatsOf,
  readTenantLicenseById,
  toTenantLicenseResource,
} from "../../registry/index.ts";
import { tenantLicenseIncludes } from "../services/tenantLicenseIncludes.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { GetTenantLicenseRequest } from "../interfaces/GetTenantLicenseRequest.ts";

/**
 * `GET /tenants/{id}/licenses/{licenseId}`: one license of a tenant
 * (operators), with its product as `include` asks.
 */
export async function getTenantLicenseHandler(
  context: RequestContext,
  input: GetTenantLicenseRequest,
): Promise<OperationResult> {
  const include = parseInclude({ value: input.query.include, allowed: tenantLicenseIncludes });
  const license = await readTenantLicenseById(context, {
    tenantId: input.path.id,
    licenseId: input.path.licenseId,
  });
  return createResourceResult({
    status: 200,
    resource: toTenantLicenseResource(context, { license, seats: await licenseSeatsOf(context, license) }),
    fieldsets: parseFieldsets(input.query),
    included: include.includes("product") ? includedProductsOf(context, [license]) : [],
  });
}
