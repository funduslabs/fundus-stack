import {
  createResourceResult,
  parseFieldsets,
  parseInclude,
  type OperationResult,
} from "@fundusstack/server";
import { toLicenseResource } from "../mappers/toLicenseResource.ts";
import { includedProductsOf } from "../services/includedProductsOf.ts";
import { licenseIncludes } from "../services/licenseIncludes.ts";
import { licenseSeatsOf } from "../services/licenseSeatsOf.ts";
import { readLicense } from "../services/readLicense.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { GetLicenseRequest } from "../interfaces/GetLicenseRequest.ts";

/**
 * `GET /organization/licenses/{id}`: one license, with its product as `include` asks.
 */
export async function getLicenseHandler(
  context: RequestContext,
  input: GetLicenseRequest,
): Promise<OperationResult> {
  const include = parseInclude({ value: input.query.include, allowed: licenseIncludes });
  const license = await readLicense(context, { licenseId: input.path.id });
  return createResourceResult({
    status: 200,
    resource: toLicenseResource(context, { license, seats: await licenseSeatsOf(context, license) }),
    fieldsets: parseFieldsets(input.query),
    included: include.includes("product") ? includedProductsOf(context, [license]) : [],
  });
}
