import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type OperationResult,
} from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { listTenantProducts } from "../services/listTenantProducts.ts";
import { toTenantProductResource } from "../mappers/toTenantProductResource.ts";
import type { ListTenantProductsRequest } from "../interfaces/ListTenantProductsRequest.ts";
import { countActiveUsersOf } from "../services/countActiveUsersOf.ts";

/**
 * `GET /tenants/{tenantId}/products`: a page of the products and extensions
 * of the installation with whether each is enabled for the tenant and, for
 * the enabled ones, how many active users hold `<slug>.use` (operators). The
 * route has checked the tenant before.
 */
export async function listTenantProductsHandler(
  context: RequestContext,
  input: ListTenantProductsRequest,
): Promise<OperationResult> {
  const { tenantId } = input.path;
  const page = await listTenantProducts(context, {
    tenantId,
    query: input.query,
    countActiveUsers: (product) => countActiveUsersOf(context, product),
  });
  const fieldsets = parseFieldsets(input.query);
  return {
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((view) =>
        applySparseFieldsets({ resource: toTenantProductResource(tenantId, view), fieldsets }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  };
}
