import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ISecretSourceId } from "../interfaces/ISecretSourceId.ts";
import { secretsFolder } from "../tables/secretsFolder.ts";

/**
 * Whether a folder is backed by a source.
 *
 * @param transaction - The transaction whose tenant is searched.
 * @param input - The id of the source.
 * @returns `true` while there is one.
 */
export async function isSourceMounted(
  transaction: ITenantTransaction,
  input: ISecretSourceId,
): Promise<boolean> {
  const folders = await transaction.database
    .select({ id: secretsFolder.id })
    .from(secretsFolder)
    .where(and(eq(secretsFolder.tenantId, transaction.tenantId), eq(secretsFolder.sourceId, input.sourceId)))
    .limit(1);
  return folders.length > 0;
}
