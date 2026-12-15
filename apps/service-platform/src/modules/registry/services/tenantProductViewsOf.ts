import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import type { TenantProductView } from "../interfaces/TenantProductView.ts";
import { findEnabledProducts } from "../repositories/findEnabledProducts.ts";

/**
 * Every installed product with whether and since when it is enabled for a
 * tenant, without the number of its users.
 */
export async function tenantProductViewsOf(
  context: ApplicationContext,
  input: { readonly tenantId: string },
): Promise<TenantProductView[]> {
  const rows = await withTenantTransaction(context, {
    tenantId: input.tenantId,
    work: (transaction) => findEnabledProducts(transaction),
  });
  const enabledAt = new Map(rows.map((row) => [row.product, row.enabledAt]));
  return context.registry.products.map((product) => ({ product, enabledAt: enabledAt.get(product.slug) }));
}
