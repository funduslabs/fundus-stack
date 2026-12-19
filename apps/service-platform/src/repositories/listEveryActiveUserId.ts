import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import { directoryUser } from "../tables/directoryUser.ts";

/** The ids of every active user of the transaction's tenant. */
export async function listEveryActiveUserId(transaction: ITenantTransaction): Promise<string[]> {
  const rows = await transaction.database
    .select({ id: directoryUser.id })
    .from(directoryUser)
    .where(and(eq(directoryUser.tenantId, transaction.tenantId), eq(directoryUser.status, "active")));
  return rows.map((row) => row.id);
}
