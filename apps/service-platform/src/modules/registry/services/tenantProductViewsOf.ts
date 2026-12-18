import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import type { TenantProductView } from "../interfaces/TenantProductView.ts";
import { findEnabledProducts } from "../repositories/findEnabledProducts.ts";
import { findProductDeletions } from "../repositories/findProductDeletions.ts";
import { useProductRegistry } from "../../../clients/useProductRegistry.ts";

/**
 * Every installed product with whether and since when it is enabled for a
 * tenant and what of it waits to be deleted, without the number of its users.
 */
export async function tenantProductViewsOf(
  context: ApplicationContext,
  input: { readonly tenantId: string },
): Promise<TenantProductView[]> {
  const { rows, deletions } = await withTenantTransaction(context, {
    tenantId: input.tenantId,
    work: async (transaction) => ({
      rows: await findEnabledProducts(transaction),
      deletions: await findProductDeletions(transaction),
    }),
  });
  const enabledAt = new Map(rows.map((row) => [row.product, row.enabledAt]));
  return useProductRegistry().products.map((product) => ({
    product,
    enabledAt: enabledAt.get(product.slug),
    deletion: deletions.find((deletion) => deletion.product === product.slug),
  }));
}
