import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IGrantId } from "../interfaces/IGrantId.ts";
import { secretsFolderGrant } from "../tables/secretsFolderGrant.ts";

/**
 * Deletes a right given on a folder of the transaction's tenant.
 *
 * @param transaction - The transaction whose tenant the folder belongs to.
 * @param input - The ids of the folder and the grant.
 */
export async function deleteSecretFolderGrantRow(
  transaction: ITenantTransaction,
  input: IGrantId,
): Promise<void> {
  await transaction.database
    .delete(secretsFolderGrant)
    .where(
      and(
        eq(secretsFolderGrant.tenantId, transaction.tenantId),
        eq(secretsFolderGrant.folderId, input.folderId),
        eq(secretsFolderGrant.id, input.grantId),
      ),
    );
}
