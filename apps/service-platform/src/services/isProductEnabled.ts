import type { IDatabaseContext } from "../interfaces/IDatabaseContext.ts";
import { withTenantTransaction } from "../repositories/withTenantTransaction.ts";
import type { ITenantProduct } from "../interfaces/ITenantProduct.ts";
import { findEnabledProduct } from "../repositories/findEnabledProduct.ts";

/**
 * Whether a product is enabled for a tenant. Used by the proxy, the
 * module assets, product credentials, the assignment of product
 * permissions, the webhooks and the OAuth consent.
 *
 * @param context - The context with the database.
 * @param input - The tenant and the product's slug.
 * @returns Whether the tenant has the product enabled.
 */
export async function isProductEnabled(context: IDatabaseContext, input: ITenantProduct): Promise<boolean> {
  const row = await withTenantTransaction(context, {
    tenantId: input.tenantId,
    work: (transaction) => findEnabledProduct(transaction, { product: input.product }),
  });
  return row !== undefined;
}
