import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceResult } from "../../../http/jsonApi/createResourceResult.ts";
import { toOrganizationResource } from "../mappers/toOrganizationResource.ts";
import { updateOrganization } from "../services/updateOrganization.ts";

/**
 * `PATCH /organization`: changes name, locale or settings of the organization.
 */
export const updateOrganizationHandler: OperationHandler<"updateOrganization"> = async (context, input) => {
  const tenant = await updateOrganization(context, {
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  return createResourceResult({ status: 200, resource: toOrganizationResource(context, tenant) });
};
