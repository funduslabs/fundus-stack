import { eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import { accessRole } from "../../../tables/accessRole.ts";

/** The ids of every role of the transaction's tenant. */
export async function listRoleIds(transaction: TenantTransaction): Promise<string[]> {
  const rows = await transaction.database
    .select({ id: accessRole.id })
    .from(accessRole)
    .where(eq(accessRole.tenantId, transaction.tenantId));
  return rows.map((row) => row.id);
}
