import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { applySparseFieldsets } from "../../../http/jsonApi/applySparseFieldsets.ts";
import { createResourceDocument } from "../../../http/jsonApi/createResourceDocument.ts";
import { parseFieldsets } from "../../../http/jsonApi/parseFieldsets.ts";
import { toTenantResource } from "../mappers/toTenantResource.ts";
import { readTenant } from "../services/readTenant.ts";

/**
 * `GET /tenants/{id}`: one tenant (operators).
 */
export const getTenantHandler: OperationHandler<"getTenant"> = async (context, input) => {
  const resource = toTenantResource(context, await readTenant(context, { tenantId: input.path.id }));
  return {
    status: 200,
    document: createResourceDocument({
      resource: applySparseFieldsets({ resource, fieldsets: parseFieldsets(input.query) }),
    }),
  };
};
