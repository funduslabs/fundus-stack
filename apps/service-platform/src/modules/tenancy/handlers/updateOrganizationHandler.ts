import { createResourceResult, type OperationResult } from "@fundusstack/server";
import { toOrganizationResource } from "../mappers/toOrganizationResource.ts";
import { updateOrganization } from "../services/updateOrganization.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { UpdateOrganizationRequest } from "../interfaces/UpdateOrganizationRequest.ts";

/**
 * `PATCH /organization`: changes name, locale or settings of the organization.
 */
export async function updateOrganizationHandler(
  context: RequestContext,
  input: UpdateOrganizationRequest,
): Promise<OperationResult> {
  const tenant = await updateOrganization(context, {
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  return createResourceResult({ status: 200, resource: toOrganizationResource(context, tenant) });
}
