import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceDocument } from "../../../http/jsonApi/createResourceDocument.ts";
import { toTenantResource } from "../mappers/toTenantResource.ts";
import { createTenant } from "../services/createTenant.ts";

/**
 * `POST /tenants`: creates a tenant and invites its owner (operators).
 */
export const createTenantHandler: OperationHandler<"createTenant"> = async (context, input) => {
  const tenant = await createTenant(context, input.body.data.attributes);
  return { status: 201, document: createResourceDocument({ resource: toTenantResource(context, tenant) }) };
};
