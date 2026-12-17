import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../shared/database/interfaces/TenantTransaction.ts";
import type { ServiceAccount } from "../interfaces/ServiceAccount.ts";
import type { ServiceAccountIdInput } from "../interfaces/ServiceAccountIdInput.ts";
import { directoryServiceAccount } from "../tables/directoryServiceAccount.ts";

/**
 * Finds a service account of the transaction's tenant by id.
 */
export async function findServiceAccountById(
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
    .limit(1);
  return serviceAccount;
}
