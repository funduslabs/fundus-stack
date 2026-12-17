import type { DatabaseContext } from "../interfaces/DatabaseContext.ts";
import { withTenantTransaction } from "../repositories/withTenantTransaction.ts";
import type { TenantProductInput } from "../interfaces/TenantProductInput.ts";
import { findEnabledProduct } from "../repositories/findEnabledProduct.ts";

/**
 * Whether a product is enabled for a tenant. Used by the proxy, the
 * module assets, product credentials, the assignment of product
 * permissions, the webhooks and the OAuth consent.
 */
export async function isProductEnabled(
  context: DatabaseContext,
  input: TenantProductInput,
): Promise<boolean> {
  const row = await withTenantTransaction(context, {
    tenantId: input.tenantId,
    work: (transaction) => findEnabledProduct(transaction, { product: input.product }),
  });
  return row !== undefined;
}
