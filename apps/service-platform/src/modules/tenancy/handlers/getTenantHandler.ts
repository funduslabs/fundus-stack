import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceResult } from "../../../http/jsonApi/createResourceResult.ts";
import { parseFieldsets } from "../../../http/jsonApi/parseFieldsets.ts";
import { toTenantResource } from "../mappers/toTenantResource.ts";
import { readTenant } from "../services/readTenant.ts";

/**
 * `GET /tenants/{id}`: one tenant (operators), with the `ETag` of the whole
 * resource for a later `PATCH`.
 */
export const getTenantHandler: OperationHandler<"getTenant"> = async (context, input) => {
  const tenant = await readTenant(context, { tenantId: input.path.id });
  return createResourceResult({
    status: 200,
    resource: toTenantResource(context, tenant),
    fieldsets: parseFieldsets(input.query),
  });
};
