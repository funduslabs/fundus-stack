import { createResourceResult, parseFieldsets, parseInclude } from "@fundusstack/server";
import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import {
  includedProductsOf,
  licenseSeatsOf,
  readTenantLicenseById,
  toTenantLicenseResource,
} from "../../registry/index.ts";
import { tenantLicenseIncludes } from "../services/tenantLicenseIncludes.ts";

/**
 * `GET /tenants/{id}/licenses/{licenseId}`: one license of a tenant
 * (operators), with its product as `include` asks.
 */
export const getTenantLicenseHandler: OperationHandler<"getTenantLicense"> = async (context, input) => {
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
};
