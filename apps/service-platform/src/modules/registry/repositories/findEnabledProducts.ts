import { eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IEnabledProduct } from "../../../interfaces/IEnabledProduct.ts";
import { registryEnabledProduct } from "../../../tables/registryEnabledProduct.ts";

/**
 * Every product enabled for the transaction's tenant.
 */
export function findEnabledProducts(transaction: ITenantTransaction): Promise<IEnabledProduct[]> {
  return transaction.database
    .select()
    .from(registryEnabledProduct)
    .where(eq(registryEnabledProduct.tenantId, transaction.tenantId));
}
