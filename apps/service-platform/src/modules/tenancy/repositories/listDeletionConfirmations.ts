import { eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { DeletionConfirmation } from "../interfaces/DeletionConfirmation.ts";
import { tenancyDeletionConfirmation } from "../tables/tenancyDeletionConfirmation.ts";

/**
 * The services the final deletion of the transaction's tenant waits for or
 * waited for, with their confirmations.
 */
export async function listDeletionConfirmations(
  transaction: TenantTransaction,
): Promise<DeletionConfirmation[]> {
  return transaction.database
    .select({
      id: tenancyDeletionConfirmation.id,
      service: tenancyDeletionConfirmation.service,
      confirmedAt: tenancyDeletionConfirmation.confirmedAt,
    })
    .from(tenancyDeletionConfirmation)
    .where(eq(tenancyDeletionConfirmation.tenantId, transaction.tenantId));
}
