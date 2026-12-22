import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IFolderId } from "../interfaces/IFolderId.ts";
import { secretsFolder } from "../tables/secretsFolder.ts";

/**
 * Deletes an empty folder of the transaction's tenant, with the rights given on it.
 *
 * @param transaction - The transaction whose tenant the folder belongs to.
 * @param input - The id of the folder.
 */
export async function deleteSecretFolderRow(
  transaction: ITenantTransaction,
  input: IFolderId,
): Promise<void> {
  await transaction.database
    .delete(secretsFolder)
    .where(and(eq(secretsFolder.tenantId, transaction.tenantId), eq(secretsFolder.id, input.folderId)));
}
