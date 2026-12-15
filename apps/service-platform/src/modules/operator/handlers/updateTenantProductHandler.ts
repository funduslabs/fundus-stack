import type { OperationResult } from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { readTenant } from "../../tenancy/index.ts";
import {
  toTenantProductResult,
  updateTenantProduct,
  type UpdateTenantProductRequest,
} from "../../registry/index.ts";
import { countActiveUsersOf } from "../services/countActiveUsersOf.ts";

/**
 * `PATCH /tenants/{tenantId}/products/{id}`: enables or disables a product
 * for a tenant (operators). An unknown tenant or product is `404`.
 */
export async function updateTenantProductHandler(
  context: RequestContext,
  input: UpdateTenantProductRequest,
): Promise<OperationResult> {
  const { tenantId, id } = input.path;
  await readTenant(context, { tenantId });
  const view = await updateTenantProduct(context, {
    tenantId,
    product: id,
    document: input.body,
    ifMatch: input.headers["if-match"],
    countActiveUsers: (product) => countActiveUsersOf(context, product),
  });
  return toTenantProductResult({ status: 200, tenantId, view });
}
