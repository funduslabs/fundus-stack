import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IFolderId } from "../interfaces/IFolderId.ts";
import type { ISecretFolder } from "../interfaces/ISecretFolder.ts";
import { secretsFolder } from "../tables/secretsFolder.ts";
import { secretsSource } from "../tables/secretsSource.ts";
import { folderSourceJoin } from "./folderSourceJoin.ts";
import { secretFolderColumns } from "./secretFolderColumns.ts";

/**
 * Reads a folder of the transaction's tenant.
 *
 * @param transaction - The transaction whose tenant is searched.
 * @param input - The id of the folder.
 * @returns The folder, or `undefined` when the tenant has none with that id.
 */
export async function findSecretFolderById(
  transaction: ITenantTransaction,
  input: IFolderId,
): Promise<ISecretFolder | undefined> {
  const [folder] = await transaction.database
    .select(secretFolderColumns())
    .from(secretsFolder)
    .leftJoin(secretsSource, folderSourceJoin())
    .where(and(eq(secretsFolder.tenantId, transaction.tenantId), eq(secretsFolder.id, input.folderId)))
    .limit(1);
  return folder;
}
