import { eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { ProductDeletion } from "../../../interfaces/ProductDeletion.ts";
import { registryProductDeletion } from "../../../tables/registryProductDeletion.ts";

/**
 * Every disabled product of the transaction's tenant whose data waits to be
 * deleted.
 */
export function findProductDeletions(transaction: TenantTransaction): Promise<ProductDeletion[]> {
  return transaction.database
    .select()
    .from(registryProductDeletion)
    .where(eq(registryProductDeletion.tenantId, transaction.tenantId));
}
