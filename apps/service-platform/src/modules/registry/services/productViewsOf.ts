import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { ProductView } from "../interfaces/ProductView.ts";
import { findEnabledProducts } from "../repositories/findEnabledProducts.ts";

/**
 * Every installed product with whether it is enabled for the organization.
 */
export async function productViewsOf(context: RequestContext): Promise<ProductView[]> {
  const tenantId = requestTenantOf(context).id;
  const enabled = await withTenantTransaction(context, {
    tenantId,
    work: (transaction) => findEnabledProducts(transaction),
  });
  const slugs = new Set(enabled.map((row) => row.product));
  return context.registry.products.map((product) => ({ product, enabled: slugs.has(product.slug) }));
}
