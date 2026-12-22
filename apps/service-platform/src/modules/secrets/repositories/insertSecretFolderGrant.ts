import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { INewSecretFolderGrant } from "../interfaces/INewSecretFolderGrant.ts";
import type { ISecretFolderGrant } from "../interfaces/ISecretFolderGrant.ts";
import { secretsFolderGrant } from "../tables/secretsFolderGrant.ts";

/**
 * Stores a right given on a folder of the transaction's tenant.
 *
 * @param transaction - The transaction whose tenant the folder belongs to.
 * @param input - The right, the folder and the principal.
 * @returns The grant, or `undefined` when the principal has this right on this folder already.
 */
export async function insertSecretFolderGrant(
  transaction: ITenantTransaction,
  input: INewSecretFolderGrant,
): Promise<ISecretFolderGrant | undefined> {
  const [grant] = await transaction.database
    .insert(secretsFolderGrant)
    .values({ ...input, tenantId: transaction.tenantId })
    .onConflictDoNothing()
    .returning();
  return grant;
}
