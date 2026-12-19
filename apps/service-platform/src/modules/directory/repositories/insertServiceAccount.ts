import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { INewServiceAccount } from "../interfaces/INewServiceAccount.ts";
import type { IServiceAccount } from "../../../interfaces/IServiceAccount.ts";
import { directoryServiceAccount } from "../../../tables/directoryServiceAccount.ts";

/**
 * Inserts a service account into the transaction's tenant; `undefined`
 * when another account has its name.
 *
 * @param transaction - The transaction of the tenant that gets the account.
 * @param input - The columns of the new service account, without the tenant.
 * @returns The inserted service account, or `undefined` on a name conflict.
 */
export async function insertServiceAccount(
  transaction: ITenantTransaction,
  input: INewServiceAccount,
): Promise<IServiceAccount | undefined> {
  const [serviceAccount] = await transaction.database
    .insert(directoryServiceAccount)
    .values({ ...input, tenantId: transaction.tenantId })
    .onConflictDoNothing()
    .returning();
  return serviceAccount;
}
