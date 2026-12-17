import { eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { EnabledProduct } from "../../../interfaces/EnabledProduct.ts";
import { registryEnabledProduct } from "../../../tables/registryEnabledProduct.ts";

/**
 * Every product enabled for the transaction's tenant.
 */
export function findEnabledProducts(transaction: TenantTransaction): Promise<EnabledProduct[]> {
  return transaction.database
    .select()
    .from(registryEnabledProduct)
    .where(eq(registryEnabledProduct.tenantId, transaction.tenantId));
}
