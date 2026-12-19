import { eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IProductDeletion } from "../../../interfaces/IProductDeletion.ts";
import { registryProductDeletion } from "../../../tables/registryProductDeletion.ts";

/**
 * Every disabled product of the transaction's tenant whose data waits to be
 * deleted.
 */
export function findProductDeletions(transaction: ITenantTransaction): Promise<IProductDeletion[]> {
  return transaction.database
    .select()
    .from(registryProductDeletion)
    .where(eq(registryProductDeletion.tenantId, transaction.tenantId));
}
