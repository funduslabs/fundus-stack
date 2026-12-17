import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { ServiceAccountIdInput } from "../../../interfaces/ServiceAccountIdInput.ts";
import { directoryServiceAccount } from "../../../tables/directoryServiceAccount.ts";

/**
 * Deletes a service account of the transaction's tenant.
 */
export async function deleteServiceAccountRow(
  transaction: TenantTransaction,
  input: ServiceAccountIdInput,
): Promise<void> {
  await transaction.database
    .delete(directoryServiceAccount)
    .where(
      and(
        eq(directoryServiceAccount.tenantId, transaction.tenantId),
        eq(directoryServiceAccount.id, input.serviceAccountId),
      ),
    );
}
