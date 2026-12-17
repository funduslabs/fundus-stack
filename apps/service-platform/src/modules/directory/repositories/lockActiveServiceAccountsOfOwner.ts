import { and, eq, lte } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { ServiceAccount } from "../../../interfaces/ServiceAccount.ts";
import type { OwnedServiceAccountsInput } from "../../../interfaces/OwnedServiceAccountsInput.ts";
import { directoryServiceAccount } from "../../../tables/directoryServiceAccount.ts";

/**
 * The active service accounts of an owner that were last changed before
 * the owner was deactivated, locked until the transaction ends.
 */
export async function lockActiveServiceAccountsOfOwner(
  transaction: TenantTransaction,
  input: OwnedServiceAccountsInput,
): Promise<ServiceAccount[]> {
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
