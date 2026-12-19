import { eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IDeletionConfirmation } from "../interfaces/IDeletionConfirmation.ts";
import { tenancyDeletionConfirmation } from "../tables/tenancyDeletionConfirmation.ts";

/**
 * The services the final deletion of the transaction's tenant waits for or
 * waited for, with their confirmations.
 *
 * @param transaction - The transaction of the tenant being deleted.
 * @returns One row per service; `confirmedAt` is `null` while it has not confirmed.
 */
export async function listDeletionConfirmations(
  transaction: ITenantTransaction,
): Promise<IDeletionConfirmation[]> {
  return transaction.database
    .select({
      id: tenancyDeletionConfirmation.id,
      service: tenancyDeletionConfirmation.service,
      confirmedAt: tenancyDeletionConfirmation.confirmedAt,
    })
    .from(tenancyDeletionConfirmation)
    .where(eq(tenancyDeletionConfirmation.tenantId, transaction.tenantId));
}
