import { and, eq, isNull } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { secretsFolder } from "../tables/secretsFolder.ts";

/**
 * Whether the transaction's tenant has its root folder yet.
 *
 * @param transaction - The transaction whose tenant is asked about.
 * @returns `false` until the secret store is used for the first time.
 */
export async function hasRootFolder(transaction: ITenantTransaction): Promise<boolean> {
  const rows = await transaction.database
    .select({ id: secretsFolder.id })
    .from(secretsFolder)
    .where(and(eq(secretsFolder.tenantId, transaction.tenantId), isNull(secretsFolder.parentId)))
    .limit(1);
  return rows.length > 0;
}
