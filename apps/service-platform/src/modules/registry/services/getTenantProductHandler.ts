import { type IResult, ok } from "@fundusstack/core";
import { parseFieldsets, type IOperationResult, type IRequestError } from "@fundusstack/server";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { readTenantProduct } from "./readTenantProduct.ts";
import { toTenantProductResult } from "./toTenantProductResult.ts";
import type { IGetTenantProductRequest } from "../interfaces/IGetTenantProductRequest.ts";
import { countActiveUsersOf } from "./countActiveUsersOf.ts";

/**
 * `GET /tenants/{tenantId}/products/{id}`: one product for a tenant
 * (operators), with the `ETag` for a later `PATCH`. An unknown product is
 * `404`; the route has checked the tenant before.
 */
export async function getTenantProductHandler(
  context: IRequestContext,
  input: IGetTenantProductRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const { tenantId, id } = input.path;
  const view = await readTenantProduct(context, {
    tenantId,
    product: id,
    countActiveUsers: (product) => countActiveUsersOf(context, product),
  });
  if (!view.isOk) return view;
  return ok(
    toTenantProductResult({
      status: 200,
      tenantId,
      view: view.value,
      fieldsets: parseFieldsets(input.query),
    }),
  );
}
