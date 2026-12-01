import { applySparseFieldsets, createCollectionDocument, parseFieldsets } from "@fundusstack/server";
import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { toTenantResource } from "../mappers/toTenantResource.ts";
import { listTenants } from "../services/listTenants.ts";

/**
 * `GET /tenants`: a page of tenants (operators).
 */
export const listTenantsHandler: OperationHandler<"listTenants"> = async (context, input) => {
  const page = await listTenants(context, input.query);
  const fieldsets = parseFieldsets(input.query);
  return {
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((tenant) =>
        applySparseFieldsets({ resource: toTenantResource(context, tenant), fieldsets }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  };
};
