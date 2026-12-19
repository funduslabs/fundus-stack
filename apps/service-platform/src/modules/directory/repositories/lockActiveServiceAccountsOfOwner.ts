import { and, eq, lte } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IServiceAccount } from "../../../interfaces/IServiceAccount.ts";
import type { IOwnedServiceAccounts } from "../../../interfaces/IOwnedServiceAccounts.ts";
import { directoryServiceAccount } from "../../../tables/directoryServiceAccount.ts";

/**
 * The active service accounts of an owner that were last changed before
 * the owner was deactivated, locked until the transaction ends.
 */
export async function lockActiveServiceAccountsOfOwner(
  transaction: ITenantTransaction,
  input: IOwnedServiceAccounts,
): Promise<IServiceAccount[]> {
  return transaction.database
    .select()
    .from(directoryServiceAccount)
    .where(
      and(
        eq(directoryServiceAccount.tenantId, transaction.tenantId),
        eq(directoryServiceAccount.ownerId, input.ownerId),
        eq(directoryServiceAccount.status, "active"),
        lte(directoryServiceAccount.updatedAt, input.deactivatedAt),
      ),
    )
    .for("update");
}
