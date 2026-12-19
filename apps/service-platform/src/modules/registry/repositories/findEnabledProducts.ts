import { eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IEnabledProduct } from "../../../interfaces/IEnabledProduct.ts";
import { registryEnabledProduct } from "../../../tables/registryEnabledProduct.ts";

/**
 * Every product enabled for the transaction's tenant.
 *
 * @param transaction - The transaction of the tenant whose products are read.
 * @returns The rows of the enabled products, in no particular order.
 */
export function findEnabledProducts(transaction: ITenantTransaction): Promise<IEnabledProduct[]> {
  return transaction.database
    .select()
    .from(registryEnabledProduct)
    .where(eq(registryEnabledProduct.tenantId, transaction.tenantId));
}
