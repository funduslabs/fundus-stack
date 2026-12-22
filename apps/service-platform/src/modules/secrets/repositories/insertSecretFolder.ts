import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { INewSecretFolder } from "../interfaces/INewSecretFolder.ts";
import type { ISecretFolder } from "../interfaces/ISecretFolder.ts";
import { secretsFolder } from "../tables/secretsFolder.ts";
import { findSecretFolderById } from "./findSecretFolderById.ts";

/**
 * Inserts a folder for the transaction's tenant.
 *
 * @param transaction - The transaction whose tenant gets the folder.
 * @param input - The folder.
 * @returns The folder, or `undefined` when the tenant already has one at this path.
 */
export async function insertSecretFolder(
  transaction: ITenantTransaction,
  input: INewSecretFolder,
): Promise<ISecretFolder | undefined> {
  const rows = await transaction.database
    .insert(secretsFolder)
    .values({ ...input, tenantId: transaction.tenantId })
    .onConflictDoNothing()
    .returning({ id: secretsFolder.id });
  return rows.length === 0 ? undefined : findSecretFolderById(transaction, { folderId: input.id });
}
