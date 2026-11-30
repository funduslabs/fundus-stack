import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceResult } from "../../../http/jsonApi/createResourceResult.ts";
import { toTenantResource } from "../../tenancy/index.ts";
import { resetTenantOwnerAccess } from "../services/resetTenantOwnerAccess.ts";

/**
 * `POST /tenants/{id}/reset-owner-access`: the operator's break-glass
 * reset of a tenant owner's access.
 */
export const resetTenantOwnerAccessHandler: OperationHandler<"resetTenantOwnerAccess"> = async (
  context,
  input,
) => {
  const tenant = await resetTenantOwnerAccess(context, {
    tenantId: input.path.id,
    ...input.body.data.attributes,
  });
  return createResourceResult({ status: 200, resource: toTenantResource(context, tenant) });
};
