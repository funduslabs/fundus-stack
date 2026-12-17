import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../shared/database/interfaces/TenantTransaction.ts";
import type { ServiceAccount } from "../interfaces/ServiceAccount.ts";
import type { ServiceAccountIdInput } from "../interfaces/ServiceAccountIdInput.ts";
import { directoryServiceAccount } from "../tables/directoryServiceAccount.ts";

/**
 * Finds a service account of the transaction's tenant and locks it until
 * the transaction ends, so a change compares and writes the same version.
 */
export async function lockServiceAccount(
  transaction: TenantTransaction,
  input: ServiceAccountIdInput,
): Promise<ServiceAccount | undefined> {
  const [serviceAccount] = await transaction.database
    .select()
    .from(directoryServiceAccount)
    .where(
      and(
        eq(directoryServiceAccount.tenantId, transaction.tenantId),
        eq(directoryServiceAccount.id, input.serviceAccountId),
      ),
    )
    .limit(1)
    .for("update");
  return serviceAccount;
}
