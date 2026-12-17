import { parseFieldsets, type OperationResult } from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { readTenantProduct } from "../services/readTenantProduct.ts";
import { toTenantProductResult } from "../mappers/toTenantProductResult.ts";
import type { GetTenantProductRequest } from "../interfaces/GetTenantProductRequest.ts";
import { countActiveUsersOf } from "../services/countActiveUsersOf.ts";

/**
 * `GET /tenants/{tenantId}/products/{id}`: one product for a tenant
 * (operators), with the `ETag` for a later `PATCH`. An unknown product is
 * `404`; the route has checked the tenant before.
 */
export async function getTenantProductHandler(
  context: RequestContext,
  input: GetTenantProductRequest,
): Promise<OperationResult> {
  const { tenantId, id } = input.path;
  const view = await readTenantProduct(context, {
    tenantId,
    product: id,
    countActiveUsers: (product) => countActiveUsersOf(context, product),
  });
  return toTenantProductResult({ status: 200, tenantId, view, fieldsets: parseFieldsets(input.query) });
}
