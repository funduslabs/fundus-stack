import { createResourceResult, type OperationResult, parseFieldsets } from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { GetOrganizationRequest } from "../interfaces/GetOrganizationRequest.ts";
import { toOrganizationResource } from "../mappers/toOrganizationResource.ts";
import { readOrganization } from "../services/readOrganization.ts";

/**
 * `GET /organization`: the organization of the host, for its members. Used
 * by the route file `routes/api/platform/v1/organization.get.ts`.
 */
export async function getOrganizationHandler(
  context: RequestContext,
  input: GetOrganizationRequest,
): Promise<OperationResult> {
  return createResourceResult({
    status: 200,
    resource: toOrganizationResource(context, await readOrganization(context)),
    fieldsets: parseFieldsets(input.query),
  });
}
