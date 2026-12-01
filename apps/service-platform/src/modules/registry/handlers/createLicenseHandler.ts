import { createResourceResult, type OperationResult } from "@fundusstack/server";
import { toLicenseResource } from "../mappers/toLicenseResource.ts";
import { createLicense } from "../services/createLicense.ts";
import { licenseSeatsOf } from "../services/licenseSeatsOf.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { CreateLicenseRequest } from "../interfaces/CreateLicenseRequest.ts";

/**
 * `POST /organization/licenses`: acquires a product for the organization.
 */
export async function createLicenseHandler(
  context: RequestContext,
  input: CreateLicenseRequest,
): Promise<OperationResult> {
  const license = await createLicense(context, { document: input.body });
  return createResourceResult({
    status: 201,
    resource: toLicenseResource(context, { license, seats: await licenseSeatsOf(context, license) }),
  });
}
