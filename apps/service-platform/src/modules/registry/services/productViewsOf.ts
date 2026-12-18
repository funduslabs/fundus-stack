import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { ProductView } from "../interfaces/ProductView.ts";
import { findEnabledProducts } from "../repositories/findEnabledProducts.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Every installed product with whether it is enabled for the organization.
 */
export async function productViewsOf(context: RequestContext): Promise<ProductView[]> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  const enabled = await withTenantTransaction(context, {
    tenantId,
    work: (transaction) => findEnabledProducts(transaction),
  });
  const slugs = new Set(enabled.map((row) => row.product));
  return context.registry.products.map((product) => ({ product, enabled: slugs.has(product.slug) }));
}
