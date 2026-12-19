import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { INewServiceAccountCredential } from "../interfaces/INewServiceAccountCredential.ts";
import type { IServiceAccountCredential } from "../interfaces/IServiceAccountCredential.ts";
import { identityServiceAccountCredential } from "../tables/identityServiceAccountCredential.ts";

/**
 * Inserts a credential into the transaction's tenant; `undefined` when
 * another credential of the account that is not revoked has its name.
 *
 * @param transaction - The transaction of the tenant the service account belongs to.
 * @param input - The columns of the new credential except its tenant.
 * @returns The inserted credential, or `undefined` when its name is taken.
 */
export async function insertCredential(
  transaction: ITenantTransaction,
  input: INewServiceAccountCredential,
): Promise<IServiceAccountCredential | undefined> {
  const [credential] = await transaction.database
    .insert(identityServiceAccountCredential)
    .values({ ...input, tenantId: transaction.tenantId })
    .onConflictDoNothing()
    .returning();
  return credential;
}
