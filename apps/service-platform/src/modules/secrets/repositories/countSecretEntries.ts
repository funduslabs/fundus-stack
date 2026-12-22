import { eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { secretsFolder } from "../tables/secretsFolder.ts";
import { secretsSecret } from "../tables/secretsSecret.ts";

/**
 * Counts the folders and secrets of the transaction's tenant.
 *
 * @param transaction - The transaction whose tenant is counted.
 * @returns How many entries its secret store has.
 */
export async function countSecretEntries(transaction: ITenantTransaction): Promise<number> {
  const { database, tenantId } = transaction;
  const folders = await database.$count(secretsFolder, eq(secretsFolder.tenantId, tenantId));
  return folders + (await database.$count(secretsSecret, eq(secretsSecret.tenantId, tenantId)));
}
