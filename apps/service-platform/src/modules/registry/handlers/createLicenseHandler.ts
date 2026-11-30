import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceResult } from "../../../http/jsonApi/createResourceResult.ts";
import { toLicenseResource } from "../mappers/toLicenseResource.ts";
import { createLicense } from "../services/createLicense.ts";
import { licenseSeatsOf } from "../services/licenseSeatsOf.ts";

/**
 * `POST /organization/licenses`: acquires a product for the organization.
 */
export const createLicenseHandler: OperationHandler<"createLicense"> = async (context, input) => {
  const license = await createLicense(context, { document: input.body });
  return createResourceResult({
    status: 201,
    resource: toLicenseResource(context, { license, seats: await licenseSeatsOf(context, license) }),
  });
};
