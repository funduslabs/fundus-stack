import { eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { accessRole } from "../../../tables/accessRole.ts";

/**
 * The ids of every role of the transaction's tenant.
 *
 * @param transaction - The transaction of the tenant to read.
 * @returns The ids in no particular order.
 */
export async function listRoleIds(transaction: ITenantTransaction): Promise<string[]> {
  const rows = await transaction.database
    .select({ id: accessRole.id })
    .from(accessRole)
    .where(eq(accessRole.tenantId, transaction.tenantId));
  return rows.map((row) => row.id);
}
