import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { toTenantProductResult } from "./toTenantProductResult.ts";
import { updateTenantProduct } from "./updateTenantProduct.ts";
import type { IUpdateTenantProductRequest } from "../interfaces/IUpdateTenantProductRequest.ts";
import { countActiveUsersOf } from "./countActiveUsersOf.ts";

/**
 * `PATCH /tenants/{tenantId}/products/{id}`: enables or disables a product
 * for a tenant, or starts the final deletion of a disabled one's data
 * (operators). An unknown product is `404` (the route has checked the
 * tenant before), a tenant that is being deleted `409`.
 *
 * @param context - The request's context: the operator and logger.
 * @param input - The validated request with the tenant's id, the product's slug, the document and its `If-Match`.
 * @returns The `200` with the product as stored, or `not_found`, `conflict` or another error of the change.
 */
export async function updateTenantProductHandler(
  context: IRequestContext,
  input: IUpdateTenantProductRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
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
  if (!view.isOk) return view;
  return ok(toTenantProductResult({ status: 200, tenantId, view: view.value }));
}
