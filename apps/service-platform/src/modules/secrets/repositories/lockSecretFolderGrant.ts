import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IGrantId } from "../interfaces/IGrantId.ts";
import type { ISecretFolderGrant } from "../interfaces/ISecretFolderGrant.ts";
import { secretsFolderGrant } from "../tables/secretsFolderGrant.ts";

/**
 * Finds a right given on this very folder of the transaction's tenant and
 * locks it until the transaction ends.
 *
 * @param transaction - The transaction that holds the lock.
 * @param input - The ids of the folder and the grant.
 * @returns The grant, or `undefined` when the folder has none with that id.
 */
export async function lockSecretFolderGrant(
  transaction: ITenantTransaction,
  input: IGrantId,
): Promise<ISecretFolderGrant | undefined> {
  const [grant] = await transaction.database
    .select()
    .from(secretsFolderGrant)
    .where(
      and(
        eq(secretsFolderGrant.tenantId, transaction.tenantId),
        eq(secretsFolderGrant.folderId, input.folderId),
        eq(secretsFolderGrant.id, input.grantId),
      ),
    )
    .limit(1)
    .for("update");
  return grant;
}
