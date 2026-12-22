import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IFolderId } from "../interfaces/IFolderId.ts";
import { secretsFolder } from "../tables/secretsFolder.ts";
import { secretsSecret } from "../tables/secretsSecret.ts";

/**
 * Whether a folder has neither folders nor secrets in it.
 *
 * @param transaction - The transaction whose tenant is searched.
 * @param input - The id of the folder.
 * @returns `true` when it can be deleted.
 */
export async function isSecretFolderEmpty(
  transaction: ITenantTransaction,
  input: IFolderId,
): Promise<boolean> {
  const { database, tenantId } = transaction;
  const folders = await database
    .select({ id: secretsFolder.id })
    .from(secretsFolder)
    .where(and(eq(secretsFolder.tenantId, tenantId), eq(secretsFolder.parentId, input.folderId)))
    .limit(1);
  if (folders.length > 0) return false;
  const secrets = await database
    .select({ id: secretsSecret.id })
    .from(secretsSecret)
    .where(and(eq(secretsSecret.tenantId, tenantId), eq(secretsSecret.folderId, input.folderId)))
    .limit(1);
  return secrets.length === 0;
}
