import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { ServiceAccount } from "../../../interfaces/ServiceAccount.ts";
import type { ServiceAccountNameInput } from "../interfaces/ServiceAccountNameInput.ts";
import { directoryServiceAccount } from "../../../tables/directoryServiceAccount.ts";

/**
 * Finds the service account of the transaction's tenant with a name.
 */
export async function findServiceAccountByName(
  transaction: TenantTransaction,
  input: ServiceAccountNameInput,
): Promise<ServiceAccount | undefined> {
  const [serviceAccount] = await transaction.database
    .select()
    .from(directoryServiceAccount)
    .where(
      and(
        eq(directoryServiceAccount.tenantId, transaction.tenantId),
        eq(directoryServiceAccount.name, input.name),
      ),
    )
    .limit(1);
  return serviceAccount;
}
