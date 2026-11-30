import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceResult } from "../../../http/jsonApi/createResourceResult.ts";
import { toTenantResource } from "../mappers/toTenantResource.ts";
import { createTenant } from "../services/createTenant.ts";

/**
 * `POST /tenants`: creates a tenant and invites its owner (operators).
 */
export const createTenantHandler: OperationHandler<"createTenant"> = async (context, input) => {
  const tenant = await createTenant(context, input.body.data.attributes);
  return createResourceResult({ status: 201, resource: toTenantResource(context, tenant) });
};
