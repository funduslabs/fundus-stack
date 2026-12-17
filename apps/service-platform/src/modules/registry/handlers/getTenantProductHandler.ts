import { parseFieldsets, type OperationResult } from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { readTenant } from "../../tenancy/services/readTenant.ts";
import { readTenantProduct } from "../services/readTenantProduct.ts";
import { toTenantProductResult } from "../mappers/toTenantProductResult.ts";
import type { GetTenantProductRequest } from "../interfaces/GetTenantProductRequest.ts";
import { countActiveUsersOf } from "../services/countActiveUsersOf.ts";

/**
 * `GET /tenants/{tenantId}/products/{id}`: one product for a tenant
 * (operators), with the `ETag` for a later `PATCH`. An unknown tenant or
 * product is `404`.
 */
export async function getTenantProductHandler(
  context: RequestContext,
  input: GetTenantProductRequest,
): Promise<OperationResult> {
  const { tenantId, id } = input.path;
  await readTenant(context, { tenantId });
  const view = await readTenantProduct(context, {
    tenantId,
    product: id,
    countActiveUsers: (product) => countActiveUsersOf(context, product),
  });
  return toTenantProductResult({ status: 200, tenantId, view, fieldsets: parseFieldsets(input.query) });
}
