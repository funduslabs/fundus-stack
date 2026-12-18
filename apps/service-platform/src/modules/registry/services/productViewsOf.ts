import { type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { ProductView } from "../interfaces/ProductView.ts";
import { findEnabledProducts } from "../repositories/findEnabledProducts.ts";
import { useProductRegistry } from "../../../clients/useProductRegistry.ts";

/**
 * Every installed product with whether it is enabled for the organization.
 *
 * @param context - The request context.
 * @returns The products, or why the tenant of the request is unknown.
 */
export async function productViewsOf(
  context: RequestContext,
): Promise<IResult<ProductView[], IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const enabled = await withTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) => findEnabledProducts(transaction),
  });
  const slugs = new Set(enabled.map((row) => row.product));
  return ok(useProductRegistry().products.map((product) => ({ product, enabled: slugs.has(product.slug) })));
}
