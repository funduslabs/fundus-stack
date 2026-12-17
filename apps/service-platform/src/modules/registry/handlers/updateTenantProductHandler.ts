import type { OperationResult } from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { toTenantProductResult } from "../mappers/toTenantProductResult.ts";
import { updateTenantProduct } from "../services/updateTenantProduct.ts";
import type { UpdateTenantProductRequest } from "../interfaces/UpdateTenantProductRequest.ts";
import { countActiveUsersOf } from "../services/countActiveUsersOf.ts";

/**
 * `PATCH /tenants/{tenantId}/products/{id}`: enables or disables a product
 * for a tenant, or starts the final deletion of a disabled one's data
 * (operators). An unknown product is `404` (the route has checked the
 * tenant before), a tenant that is being deleted `409`.
 */
export async function updateTenantProductHandler(
  context: RequestContext,
  input: UpdateTenantProductRequest,
): Promise<OperationResult> {
  const { tenantId, id } = input.path;
  const view = await updateTenantProduct(context, {
    tenantId,
    product: id,
    document: input.body,
    ifMatch: input.headers["if-match"],
    countActiveUsers: (product) => countActiveUsersOf(context, product),
    assertChangeable: input.assertChangeable,
    assertDeletable: input.assertDeletable,
  });
  return toTenantProductResult({ status: 200, tenantId, view });
}
