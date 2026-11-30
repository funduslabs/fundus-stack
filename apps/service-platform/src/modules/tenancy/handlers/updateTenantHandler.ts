import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceResult } from "../../../http/jsonApi/createResourceResult.ts";
import { toTenantResource } from "../mappers/toTenantResource.ts";
import { updateTenant } from "../services/updateTenant.ts";

/**
 * `PATCH /tenants/{id}`: renames, suspends or reactivates a tenant (operators).
 */
export const updateTenantHandler: OperationHandler<"updateTenant"> = async (context, input) => {
  const tenant = await updateTenant(context, {
    tenantId: input.path.id,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  return createResourceResult({ status: 200, resource: toTenantResource(context, tenant) });
};
