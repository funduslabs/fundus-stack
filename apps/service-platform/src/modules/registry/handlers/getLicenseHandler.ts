import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceResult } from "../../../http/jsonApi/createResourceResult.ts";
import { parseFieldsets } from "../../../http/jsonApi/parseFieldsets.ts";
import { parseInclude } from "../../../http/jsonApi/parseInclude.ts";
import { toLicenseResource } from "../mappers/toLicenseResource.ts";
import { includedProductsOf } from "../services/includedProductsOf.ts";
import { licenseIncludes } from "../services/licenseIncludes.ts";
import { licenseSeatsOf } from "../services/licenseSeatsOf.ts";
import { readLicense } from "../services/readLicense.ts";

/**
 * `GET /organization/licenses/{id}`: one license, with its product as `include` asks.
 */
export const getLicenseHandler: OperationHandler<"getLicense"> = async (context, input) => {
  const include = parseInclude({ value: input.query.include, allowed: licenseIncludes });
  const license = await readLicense(context, { licenseId: input.path.id });
  return createResourceResult({
    status: 200,
    resource: toLicenseResource(context, { license, seats: await licenseSeatsOf(context, license) }),
    fieldsets: parseFieldsets(input.query),
    included: include.includes("product") ? includedProductsOf(context, [license]) : [],
  });
};
