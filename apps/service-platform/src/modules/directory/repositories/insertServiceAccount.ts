import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { NewServiceAccount } from "../interfaces/NewServiceAccount.ts";
import type { ServiceAccount } from "../../../interfaces/ServiceAccount.ts";
import { directoryServiceAccount } from "../../../tables/directoryServiceAccount.ts";

/**
 * Inserts a service account into the transaction's tenant; `undefined`
 * when another account has its name.
 */
export async function insertServiceAccount(
  transaction: TenantTransaction,
  input: NewServiceAccount,
): Promise<ServiceAccount | undefined> {
  const [serviceAccount] = await transaction.database
    .insert(directoryServiceAccount)
    .values({ ...input, tenantId: transaction.tenantId })
    .onConflictDoNothing()
    .returning();
  return serviceAccount;
}
