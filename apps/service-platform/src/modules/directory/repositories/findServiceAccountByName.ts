import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IServiceAccount } from "../../../interfaces/IServiceAccount.ts";
import type { IFindServiceAccountByNameArgs } from "../interfaces/IFindServiceAccountByNameArgs.ts";
import { directoryServiceAccount } from "../../../tables/directoryServiceAccount.ts";

/**
 * Finds the service account of the transaction's tenant with a name.
 *
 * @param transaction - The transaction whose tenant is searched.
 * @param input - The name, unique within the tenant.
 * @returns The service account, or `undefined` when none has that name.
 */
export async function findServiceAccountByName(
  transaction: ITenantTransaction,
  input: IFindServiceAccountByNameArgs,
): Promise<IServiceAccount | undefined> {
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
