import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { ServiceAccount } from "../../../interfaces/ServiceAccount.ts";
import type { UpdateServiceAccountRowInput } from "../interfaces/UpdateServiceAccountRowInput.ts";
import { directoryServiceAccount } from "../../../tables/directoryServiceAccount.ts";

/**
 * Changes a service account of the transaction's tenant, sets `updatedAt`
 * and returns it as stored.
 */
export async function updateServiceAccountRow(
  transaction: TenantTransaction,
  input: UpdateServiceAccountRowInput,
): Promise<ServiceAccount> {
  const [serviceAccount] = await transaction.database
    .update(directoryServiceAccount)
    .set({ ...input.changes, updatedAt: new Date() })
    .where(
      and(
        eq(directoryServiceAccount.tenantId, transaction.tenantId),
        eq(directoryServiceAccount.id, input.serviceAccountId),
      ),
    )
    .returning();
  if (serviceAccount === undefined) {
    throw new Error(`Service account ${input.serviceAccountId} was not found for the update.`);
  }
  return serviceAccount;
}
