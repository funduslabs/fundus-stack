import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IServiceAccountId } from "../../../interfaces/IServiceAccountId.ts";
import { directoryServiceAccount } from "../../../tables/directoryServiceAccount.ts";

/**
 * Deletes a service account of the transaction's tenant.
 *
 * @param transaction - The transaction whose tenant owns the account.
 * @param input - The id of the service account to delete.
 */
export async function deleteServiceAccountRow(
  transaction: ITenantTransaction,
  input: IServiceAccountId,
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
