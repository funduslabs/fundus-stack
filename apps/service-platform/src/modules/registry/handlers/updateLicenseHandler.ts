import { createResourceResult, type OperationResult } from "@fundusstack/server";
import { toLicenseResource } from "../mappers/toLicenseResource.ts";
import { licenseSeatsOf } from "../services/licenseSeatsOf.ts";
import { updateLicense } from "../services/updateLicense.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { UpdateLicenseRequest } from "../interfaces/UpdateLicenseRequest.ts";

/**
 * `PATCH /organization/licenses/{id}`: changes the plan, converts a trial,
 * cancels or renews a license.
 */
export async function updateLicenseHandler(
  context: RequestContext,
  input: UpdateLicenseRequest,
): Promise<OperationResult> {
  const license = await updateLicense(context, {
    licenseId: input.path.id,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  return createResourceResult({
    status: 200,
    resource: toLicenseResource(context, { license, seats: await licenseSeatsOf(context, license) }),
  });
}
