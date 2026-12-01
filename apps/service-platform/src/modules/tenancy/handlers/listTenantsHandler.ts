import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type OperationResult,
} from "@fundusstack/server";
import { toTenantResource } from "../mappers/toTenantResource.ts";
import { listTenants } from "../services/listTenants.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListTenantsRequest } from "../interfaces/ListTenantsRequest.ts";

/**
 * `GET /tenants`: a page of tenants (operators).
 */
export async function listTenantsHandler(
  context: RequestContext,
  input: ListTenantsRequest,
): Promise<OperationResult> {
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
}
