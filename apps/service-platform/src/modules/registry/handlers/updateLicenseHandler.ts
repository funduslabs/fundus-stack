import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceResult } from "../../../http/jsonApi/createResourceResult.ts";
import { toLicenseResource } from "../mappers/toLicenseResource.ts";
import { licenseSeatsOf } from "../services/licenseSeatsOf.ts";
import { updateLicense } from "../services/updateLicense.ts";

/**
 * `PATCH /organization/licenses/{id}`: changes the plan, converts a trial,
 * cancels or renews a license.
 */
export const updateLicenseHandler: OperationHandler<"updateLicense"> = async (context, input) => {
  const license = await updateLicense(context, {
    licenseId: input.path.id,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  return createResourceResult({
    status: 200,
    resource: toLicenseResource(context, { license, seats: await licenseSeatsOf(context, license) }),
  });
};
