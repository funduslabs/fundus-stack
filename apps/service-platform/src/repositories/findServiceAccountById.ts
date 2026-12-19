import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import type { IServiceAccount } from "../interfaces/IServiceAccount.ts";
import type { IServiceAccountId } from "../interfaces/IServiceAccountId.ts";
import { directoryServiceAccount } from "../tables/directoryServiceAccount.ts";

/**
 * Finds a service account of the transaction's tenant by id.
 */
export async function findServiceAccountById(
  transaction: ITenantTransaction,
  input: IServiceAccountId,
): Promise<IServiceAccount | undefined> {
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
